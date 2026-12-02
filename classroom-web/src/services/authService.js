import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export const formatAuthError = (error) => {
  const code = error?.code || '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Email sudah digunakan. Silakan gunakan email lain atau login.';
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/weak-password':
      return 'Password terlalu lemah. Minimal 6 karakter.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email atau password salah.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan gagal. Silakan coba beberapa saat lagi.';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Periksa jaringan Anda.';
    default:
      return error?.message || 'Terjadi kesalahan sistem autentikasi.';
  }
};

export const registerUser = async ({ email, password, displayName, role }) => {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName });

    const userProfile = {
      uid: cred.user.uid,
      displayName,
      email: cred.user.email,
      role,
      photoURL: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'users', cred.user.uid), userProfile);
    return { user: cred.user, profile: userProfile, error: null };
  } catch (error) {
    return { user: null, profile: null, error: formatAuthError(error) };
  }
};

export const loginUser = async ({ email, password }) => {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    return {
      user: cred.user,
      profile: snap.exists() ? snap.data() : null,
      error: null,
    };
  } catch (error) {
    return { user: null, profile: null, error: formatAuthError(error) };
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    return { error: formatAuthError(error) };
  }
};
