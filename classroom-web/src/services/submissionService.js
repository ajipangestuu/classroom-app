import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SUBMISSION_STATUS } from '../data/constants';
import { calculateSubmissionStatus } from '../lib/validators';

export const submitAssignment = async ({ classId, assignmentId, studentId, answer, dueAt }) => {
  try {
    const status = calculateSubmissionStatus(dueAt, new Date());
    const ref = doc(db, 'classes', classId, 'assignments', assignmentId, 'submissions', studentId);
    const existing = await getDoc(ref);

    const data = {
      studentId,
      answer: answer.trim(),
      status:
        existing.exists() && existing.data().status === SUBMISSION_STATUS.GRADED
          ? SUBMISSION_STATUS.GRADED
          : status,
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (!existing.exists()) {
      data.grade = null;
      data.feedback = null;
    }

    await setDoc(ref, data, { merge: true });
    return { submission: { id: studentId, ...data }, error: null };
  } catch (error) {
    return { submission: null, error: error.message || 'Gagal mengumpulkan tugas.' };
  }
};

export const getStudentSubmission = async (classId, assignmentId, studentId) => {
  try {
    const snap = await getDoc(
      doc(db, 'classes', classId, 'assignments', assignmentId, 'submissions', studentId)
    );
    return { submission: snap.exists() ? { id: snap.id, ...snap.data() } : null, error: null };
  } catch (error) {
    return { submission: null, error: error.message || 'Gagal mengambil pengumpulan siswa.' };
  }
};

export const getSubmissionsByAssignment = async (classId, assignmentId) => {
  try {
    const snap = await getDocs(
      collection(db, 'classes', classId, 'assignments', assignmentId, 'submissions')
    );
    const submissions = [];

    for (const d of snap.docs) {
      const uSnap = await getDoc(doc(db, 'users', d.data().studentId));
      submissions.push({
        id: d.id,
        ...d.data(),
        studentName: uSnap.exists() ? uSnap.data().displayName : 'Siswa',
        studentEmail: uSnap.exists() ? uSnap.data().email : '',
      });
    }
    return { submissions, error: null };
  } catch (error) {
    return { submissions: [], error: error.message || 'Gagal mengambil daftar pengumpulan.' };
  }
};

export const gradeSubmission = async ({
  classId,
  assignmentId,
  studentId,
  grade,
  feedback = '',
}) => {
  try {
    const num = Number(grade);
    if (isNaN(num) || num < 0 || num > 100) {
      return { error: 'Nilai harus antara 0-100.' };
    }

    await updateDoc(
      doc(db, 'classes', classId, 'assignments', assignmentId, 'submissions', studentId),
      {
        grade: num,
        feedback: feedback.trim(),
        status: SUBMISSION_STATUS.GRADED,
        updatedAt: serverTimestamp(),
      }
    );
    return { error: null };
  } catch (error) {
    return { error: error.message || 'Gagal menyimpan nilai.' };
  }
};
