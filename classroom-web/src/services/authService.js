import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateCurrentUser, updateProfile } from "firebase/auth";

import {doc, setDoc, getDoc, serverTimestamp} from 'firebase/firestore';
import {auth, db} from '../lib/firebase';

export const formatAutherror = (error) =>  {
  const code = error?.code || '';

  switch (code) {
    case 'auth/email-already-use':
      return "Email sudah digunakan. Silahkan gunakan email lain atau login";
    case 'auth/invalid-email':
      return 'Format email tidak valid.';
    case 'auth/weak-password':
      return 'Password terlalu lemah. Minimal 6 karakter.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email atau password salah.';
    default:
      return error?.message || 'Terjadi Kesalahan sistem autentikasi'
  } 
};


export const registerUser = async ({email, password, displayName, role}) => {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email,password);
    await updateProfile(cred.user, {displayName});
    // isi dari userProfile
    const userProfile = {
      uid: cred.user.uid,
      displayName,
      email: cred.user.email,
      role,
      photoUrl: null,
      createdAt: serverTimestamp(),
      updateAt: serverTimestamp(),
    } ;
      await setDoc(doc(db, 'users', cred.user.uid), userProfile);
      return {user: cred.user, profile: userProfile, error: null}
  } catch (error) {
    return {user: null, profile: null, error: formatAutherror(error) }
  }
};


export const loginUser = async ({email, password}) => {
  try{
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    return {user: cred.user, profile: snap.exists()}
  } catch(error) {
    return {user: null, profile: null, error: formatAutherror(error)}
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
    return {error: null}
  } catch (error) {
    return { error: formatAutherror(error)}
  }
};



