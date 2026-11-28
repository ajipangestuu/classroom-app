import { collection, doc, addDoc, getDocs, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const createMaterial = async (classId, userId, { title, description = '', contentUrl = '' }) => {
  try {
    const materialData = {
      title: title.trim(),
      description: description.trim(),
      contentUrl: contentUrl.trim(),
      createdBy: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'classes', classId, 'materials'), materialData);
    return { material: { id: docRef.id, ...materialData }, error: null };
  } catch (error) {
    return { material: null, error: error.message };
  }
};

export const getMaterials = async (classId) => {
  try {
    const snap = await getDocs(collection(db, 'classes', classId, 'materials'));
    return { materials: snap.docs.map((d) => ({ id: d.id, ...d.data() })), error: null };
  } catch (error) {
    return { materials: [], error: error.message };
  }
};

export const deleteMaterial = async (classId, materialId) => {
  try {
    await deleteDoc(doc(db, 'classes', classId, 'materials', materialId));
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};
