import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase.js';
import { loginUser, registerUser, logoutUser } from '../../services/authService.js';
import { ROLES } from '../../data/constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const profileDoc = await getDoc(doc(db, 'users', currentUser.uid));
          setUserProfile(profileDoc.exists() ? profileDoc.data() : null);
        } catch {
          setUserProfile(null);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async ({ email, password }) => {
    const res = await loginUser({ email, password });
    if (res.user) {
      setUser(res.user);
      setUserProfile(res.profile);
    }
    return res;
  };

  const register = async ({ email, password, displayName, role }) => {
    const res = await registerUser({ email, password, displayName, role });
    if (res.user) {
      setUser(res.user);
      setUserProfile(res.profile);
    }
    return res;
  };

  const logout = async () => {
    const res = await logoutUser();
    if (!res.error) {
      setUser(null);
      setUserProfile(null);
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        role: userProfile?.role || null,
        isTeacher: userProfile?.role === ROLES.TEACHER,
        isStudent: userProfile?.role === ROLES.STUDENT,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
