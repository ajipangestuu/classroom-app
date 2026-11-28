# 📖 Guide — Langkah Penulisan Syntax Classroom Web

Panduan ini berisi langkah-langkah penulisan syntax kode secara langsung, terstruktur dari setup awal hingga implementasi setiap file.

---

## Langkah 1: Setup Proyek & Instalasi Dependensi

Jalankan perintah berikut di terminal:

```bash
# 1. Inisialisasi Vite React (JavaScript)
npm create vite@latest classroom-web -- --template react
cd classroom-web

# 2. Install dependensi utama
npm install firebase react-router-dom

# 3. Install Tailwind CSS v4 & testing dependencies
npm install -D tailwindcss @tailwindcss/vite vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

---

## Langkah 2: Konfigurasi Script & Tools

### `package.json` (Scripts)
Tambahkan script `test` dan `test:run`:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

### `vite.config.js`
Aktifkan Tailwind CSS plugin dan konfigurasi runner Vitest:
```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
  },
});
```

### `src/index.css`
Import Tailwind CSS:
```css
@import "tailwindcss";

@layer base {
  body {
    @apply bg-slate-50 text-slate-900 antialiased font-sans;
  }
}
```

---

## Langkah 3: Konfigurasi Environment & Firebase

### `.env.example`
```env
VITE_FIREBASE_API_KEY=replace-me
VITE_FIREBASE_AUTH_DOMAIN=replace-me.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=replace-me
VITE_FIREBASE_STORAGE_BUCKET=replace-me.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=replace-me
VITE_FIREBASE_APP_ID=replace-me
```

### `.env.local`
```env
VITE_FIREBASE_API_KEY=AIzaSyDemoDummyKeyForLocalDev123456
VITE_FIREBASE_AUTH_DOMAIN=classroom-web-demo.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=classroom-web-demo
VITE_FIREBASE_STORAGE_BUCKET=classroom-web-demo.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:abcdef123456
```

### `src/lib/firebase.js`
Inisialisasi singleton Firebase App, Auth, dan Firestore:
```javascript
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
```

---

## Langkah 4: Konstanta & Validasi Murni

### `src/data/constants.js`
```javascript
export const ROLES = {
  TEACHER: 'teacher',
  STUDENT: 'student',
};

export const CLASS_STATUS = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
};

export const SUBMISSION_STATUS = {
  SUBMITTED: 'submitted',
  LATE: 'late',
  GRADED: 'graded',
};
```

### `src/lib/validators.js`
```javascript
export const trimInput = (val) => (typeof val === 'string' ? val.trim() : val);

export const validateEmail = (email) => {
  const clean = trimInput(email);
  if (!clean) return 'Email wajib diisi';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(clean)) return 'Format email tidak valid';
  return null;
};

export const validatePassword = (password) => {
  if (!password) return 'Password wajib diisi';
  if (password.length < 6) return 'Password minimal 6 karakter';
  return null;
};

export const validateName = (name) => {
  const clean = trimInput(name);
  if (!clean) return 'Nama wajib diisi';
  if (clean.length < 2) return 'Nama minimal 2 karakter';
  if (clean.length > 50) return 'Nama maksimal 50 karakter';
  return null;
};

export const validateRole = (role) => {
  if (!role) return 'Role wajib dipilih';
  if (!['teacher', 'student'].includes(role)) return 'Role tidak valid';
  return null;
};

export const validateClassCode = (code) => {
  const clean = trimInput(code);
  if (!clean) return 'Kode kelas wajib diisi';
  const codeRegex = /^[A-Za-z0-9]{6}$/;
  if (!codeRegex.test(clean)) return 'Kode kelas harus 6 karakter alfanumerik';
  return null;
};

export const validateClassName = (name) => {
  const clean = trimInput(name);
  if (!clean) return 'Nama kelas wajib diisi';
  if (clean.length < 3) return 'Nama kelas minimal 3 karakter';
  if (clean.length > 100) return 'Nama kelas maksimal 100 karakter';
  return null;
};

export const validateAssignmentTitle = (title) => {
  const clean = trimInput(title);
  if (!clean) return 'Judul tugas wajib diisi';
  if (clean.length < 3) return 'Judul tugas minimal 3 karakter';
  return null;
};

export const validateDueDate = (dueDate) => {
  if (!dueDate) return 'Tenggat waktu (deadline) wajib diisi';
  const parsed = new Date(dueDate);
  if (isNaN(parsed.getTime())) return 'Format tanggal tidak valid';
  return null;
};

export const calculateSubmissionStatus = (dueDate, submittedAt = new Date()) => {
  if (!dueDate) return 'submitted';
  const due = dueDate instanceof Date ? dueDate : new Date(dueDate);
  const submitted = submittedAt instanceof Date ? submittedAt : new Date(submittedAt);
  return submitted > due ? 'late' : 'submitted';
};
```

---

## Langkah 5: Layer Services (Firebase Adapters)

### `src/services/authService.js`
```javascript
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
      return 'Email sudah terdaftar. Silakan gunakan email lain atau login.';
      case 'auth/invalid-email':
        return 'Format email tidak valid.';
      case 'auth/weak-password':
        return 'Password terlalu lemah. Minimal 6 karakter.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Email atau password salah.';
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
    return { user: cred.user, profile: snap.exists() ? snap.data() : null, error: null };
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
```

### `src/services/classService.js`
```javascript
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
```

### `src/services/materialService.js`
```javascript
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
```

### `src/services/assignmentService.js`
```javascript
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
```

### `src/services/submissionService.js`
```javascript
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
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
      status: existing.exists() && existing.data().status === SUBMISSION_STATUS.GRADED ? SUBMISSION_STATUS.GRADED : status,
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
    return { submission: null, error: error.message };
  }
};

export const getStudentSubmission = async (classId, assignmentId, studentId) => {
  try {
    const snap = await getDoc(doc(db, 'classes', classId, 'assignments', assignmentId, 'submissions', studentId));
    return { submission: snap.exists() ? { id: snap.id, ...snap.data() } : null, error: null };
  } catch (error) {
    return { submission: null, error: error.message };
  }
};

export const getSubmissionsByAssignment = async (classId, assignmentId) => {
  try {
    const snap = await getDocs(collection(db, 'classes', classId, 'assignments', assignmentId, 'submissions'));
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
    return { submissions: [], error: error.message };
  }
};

export const gradeSubmission = async ({ classId, assignmentId, studentId, grade, feedback = '' }) => {
  try {
    const num = Number(grade);
    if (isNaN(num) || num < 0 || num > 100) return { error: 'Nilai harus antara 0-100.' };

    await updateDoc(doc(db, 'classes', classId, 'assignments', assignmentId, 'submissions', studentId), {
      grade: num,
      feedback: feedback.trim(),
      status: SUBMISSION_STATUS.GRADED,
      updatedAt: serverTimestamp(),
    });
    return { error: null };
  } catch (error) {
    return { error: error.message };
  }
};
```

---

## Langkah 6: State Management (Context & Hooks)

### `src/features/auth/AuthContext.jsx`
```javascript
import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { loginUser, registerUser, logoutUser } from '../../services/authService';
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
```

### `src/hooks/useAuth.js`
```javascript
export { useAuth } from '../features/auth/AuthContext';
```

---

## Langkah 7: Komponen Presentasional Reusable

### `src/components/common/Button.jsx`
```jsx
export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  isLoading = false,
  disabled = false,
  onClick,
  className = '',
}) {
  const variants = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    secondary: 'bg-slate-200 hover:bg-slate-300 text-slate-800',
    outline: 'border border-slate-300 hover:bg-slate-100 text-slate-700',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`inline-flex items-center justify-center font-medium px-4 py-2 text-sm rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${className}`}
    >
      {isLoading ? 'Memuat...' : children}
    </button>
  );
}
```

### `src/components/common/Input.jsx`
```jsx
export default function Input({ label, id, error, required = false, className = '', ...props }) {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
          error ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:ring-indigo-200'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
```

---

## Langkah 8: Route Guards & Routing

### `src/app/guards/ProtectedRoute.jsx`
```jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="p-10 text-center">Memuat sesi...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}
```

### `src/app/guards/RoleRoute.jsx`
```jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function RoleRoute({ allowedRoles = [], children }) {
  const { user, role, loading } = useAuth();

  if (loading) return <div className="p-10 text-center">Memuat sesi...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
```

### `src/app/router.jsx`
```jsx
import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from './guards/ProtectedRoute';
import RoleRoute from './guards/RoleRoute';
import PublicOnlyRoute from './guards/PublicOnlyRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import ClassDetailPage from '../pages/classes/ClassDetailPage';
import MaterialsPage from '../pages/classes/MaterialsPage';
import AssignmentsPage from '../pages/classes/AssignmentsPage';
import SubmissionsPage from '../pages/classes/SubmissionsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'login', element: <PublicOnlyRoute><LoginPage /></PublicOnlyRoute> },
      { path: 'register', element: <PublicOnlyRoute><RegisterPage /></PublicOnlyRoute> },
      {
        path: 'dashboard',
        element: <ProtectedRoute><DashboardPage /></ProtectedRoute>,
      },
      {
        path: 'classes/:classId',
        element: <ProtectedRoute><ClassDetailPage /></ProtectedRoute>,
      },
      {
        path: 'classes/:classId/materials',
        element: <ProtectedRoute><MaterialsPage /></ProtectedRoute>,
      },
      {
        path: 'classes/:classId/assignments',
        element: <ProtectedRoute><AssignmentsPage /></ProtectedRoute>,
      },
      {
        path: 'classes/:classId/submissions',
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={['teacher']}><SubmissionsPage /></RoleRoute>
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
```

### `src/app/App.jsx`
```jsx
import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../features/auth/AuthContext';
import { router } from './router';

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
```

### `src/main.jsx`
```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

---

## Langkah 9: Testing Setup & Eksekusi

### `tests/setup.js`
```javascript
import '@testing-library/jest-dom';
```

### `tests/unit/validators.test.js`
```javascript
import { describe, test, expect } from 'vitest';
import { validateEmail, validatePassword, validateClassCode } from '../../src/lib/validators';

describe('Validators Unit Test', () => {
  test('validateEmail valid return null', () => {
    expect(validateEmail('guru@sekolah.sch.id')).toBeNull();
  });

  test('validateEmail invalid return error string', () => {
    expect(validateEmail('bukan-email')).toBe('Format email tidak valid');
    expect(validateEmail('')).toBe('Email wajib diisi');
  });

  test('validatePassword minimal 6 karakter', () => {
    expect(validatePassword('12345')).toBe('Password minimal 6 karakter');
    expect(validatePassword('123456')).toBeNull();
  });

  test('validateClassCode harus 6 digit alfanumerik', () => {
    expect(validateClassCode('ABC123')).toBeNull();
    expect(validateClassCode('ABC12')).toBe('Kode kelas harus 6 karakter alfanumerik');
  });
});
```

### Perintah Menjalankan Testing & Build
```bash
# Jalankan test runner
npm run test:run

# Jalankan build production
npm run build

# Preview hasil build
npm run preview
```
