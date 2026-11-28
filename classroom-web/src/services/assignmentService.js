import { collection, doc, addDoc, getDoc, getDocs, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const createAssignment = async (classId, userId, { title, description = '', dueAt }) => {
  try {
    const dueDate = dueAt instanceof Date ? dueAt : new Date(dueAt);
    const assignmentData = {
      title: title.trim(),
      description: description.trim(),
      dueAt: Timestamp.fromDate(dueDate),
      createdBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'classes', classId, 'assignments'), assignmentData);
    return { assignment: { id: docRef.id, ...assignmentData }, error: null };
  } catch (error) {
    return { assignment: null, error: error.message };
  }
};

export const getAssignments = async (classId) => {
  try {
    const snap = await getDocs(collection(db, 'classes', classId, 'assignments'));
    return { assignments: snap.docs.map((d) => ({ id: d.id, ...d.data() })), error: null };
  } catch (error) {
    return { assignments: [], error: error.message };
  }
};

export const getAssignmentById = async (classId, assignmentId) => {
  try {
    const snap = await getDoc(doc(db, 'classes', classId, 'assignments', assignmentId));
    if (!snap.exists()) return { assignment: null, error: 'Tugas tidak ditemukan.' };
    return { assignment: { id: snap.id, ...snap.data() }, error: null };
  } catch (error) {
    return { assignment: null, error: error.message };
  }
};

export const deleteAssignment = async (classId, assignmentId) => {
  try {
    await deleteDoc(doc(db, 'classes', classId, 'assignments', assignmentId));
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};

