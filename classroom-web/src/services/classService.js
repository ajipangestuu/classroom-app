import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CLASS_STATUS, ROLES } from '../data/constants';

export const generateClassCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const createClass = async (teacherId, { name, description = '' }) => {
  try {
    const joinCode = generateClassCode();
    const classData = {
      name: name.trim(),
      description: description.trim(),
      joinCode,
      teacherId,
      status: CLASS_STATUS.ACTIVE,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, 'classes'), classData);

    await setDoc(doc(db, 'classes', docRef.id, 'members', teacherId), {
      userId: teacherId,
      role: ROLES.TEACHER,
      joinedAt: serverTimestamp(),
    });

    return { classItem: { id: docRef.id, ...classData }, error: null };
  } catch (error) {
    return { classItem: null, error: error.message };
  }
};

export const getClassById = async (classId) => {
  try {
    const snap = await getDoc(doc(db, 'classes', classId));
    if (!snap.exists()) return { classItem: null, error: 'Kelas tidak ditemukan.' };
    return { classItem: { id: snap.id, ...snap.data() }, error: null };
  } catch (error) {
    return { classItem: null, error: error.message };
  }
};

export const getTeacherClasses = async (teacherId) => {
  try {
    const q = query(collection(db, 'classes'), where('teacherId', '==', teacherId));
    const snap = await getDocs(q);
    return { classes: snap.docs.map((d) => ({ id: d.id, ...d.data() })), error: null };
  } catch (error) {
    return { classes: [], error: error.message };
  }
};

export const getStudentClasses = async (studentId) => {
  try {
    const snap = await getDocs(collection(db, 'classes'));
    const classes = [];
    for (const classDoc of snap.docs) {
      const memberDoc = await getDoc(doc(db, 'classes', classDoc.id, 'members', studentId));
      if (memberDoc.exists()) {
        classes.push({ id: classDoc.id, ...classDoc.data() });
      }
    }
    return { classes, error: null };
  } catch (error) {
    return { classes: [], error: error.message };
  }
};

export const joinClassByCode = async (studentId, joinCode) => {
  try {
    const cleanCode = joinCode.trim().toUpperCase();
    const q = query(collection(db, 'classes'), where('joinCode', '==', cleanCode));
    const snap = await getDocs(q);

    if (snap.empty) return { classItem: null, error: 'Kode kelas tidak ditemukan.' };

    const classDoc = snap.docs[0];
    const memberRef = doc(db, 'classes', classDoc.id, 'members', studentId);
    const existing = await getDoc(memberRef);

    if (existing.exists()) {
      return { classItem: { id: classDoc.id, ...classDoc.data() }, error: 'Sudah bergabung di kelas ini.' };
    }

    await setDoc(memberRef, {
      userId: studentId,
      role: ROLES.STUDENT,
      joinedAt: serverTimestamp(),
    });

    return { classItem: { id: classDoc.id, ...classDoc.data() }, error: null };
  } catch (error) {
    return { classItem: null, error: error.message };
  }
};

export const archiveClass = async (classId) => {
  try {
    await updateDoc(doc(db, 'classes', classId), {
      status: CLASS_STATUS.ARCHIVED,
      updatedAt: serverTimestamp(),
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

export const getClassMembers = async (classId) => {
  try {
    const membersSnap = await getDocs(collection(db, 'classes', classId, 'members'));
    const members = [];
    for (const mDoc of membersSnap.docs) {
      const mData = mDoc.data();
      const userSnap = await getDoc(doc(db, 'users', mData.userId));
      members.push({
        id: mDoc.id,
        ...mData,
        displayName: userSnap.exists() ? userSnap.data().displayName : 'Pengguna',
        email: userSnap.exists() ? userSnap.data().email : '',
      });
    }
    return { members, error: null };
  } catch (error) {
    return { members: [], error: error.message };
  }
};
