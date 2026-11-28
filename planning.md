# Planning — Classroom Web Application

## Tujuan dan konsep

Classroom Web Application adalah website pembelajaran untuk browser desktop dan mobile browser. Teacher mengelola kelas, materi, tugas, dan submission; student bergabung ke kelas, membaca materi, dan mengumpulkan tugas. MVP memprioritaskan autentikasi, dashboard berbasis role, CRUD kelas/materi/tugas, submission, validasi, responsive UI, dan Security Rules.

## Target pengguna dan fitur utama

- **Teacher**: register/login, membuat dan mengarsipkan kelas, mengelola materi/tugas, melihat submission.
- **Student**: register/login, bergabung memakai kode kelas, melihat materi/tugas, mengirim submission.
- **Semua user**: profil, logout, loading/empty/error state, validasi input.

## User flow dan navigasi

Flow umum: `/` → `/login` atau `/dashboard`; user baru → `/register` → pembuatan profil Firestore → dashboard. Teacher: `Dashboard → Buat Kelas → Detail Kelas → Materi/Tugas → Submission`. Student: `Dashboard → Gabung Kelas → Detail Kelas → Materi/Tugas → Kumpulkan`.

| Rute | Akses | Fungsi |
|---|---|---|
| `/` | publik | redirect berdasarkan auth |
| `/login`, `/register` | publik | autentikasi |
| `/dashboard` | authenticated | ringkasan kelas |
| `/classes/:classId` | member | detail kelas |
| `/classes/:classId/materials` | member/teacher | materi |
| `/classes/:classId/assignments` | member/teacher | tugas |
| `/classes/:classId/assignments/:assignmentId` | member | detail/submission |
| `/classes/:classId/submissions` | teacher | submission siswa |
| `/profile` | authenticated | profil |

Route guard memeriksa auth state, role, dan membership.

## Tech stack

React.js + Vite, JavaScript/JSX, Tailwind CSS, Firebase Authentication (email/password), Cloud Firestore, React Router, Vitest, React Testing Library, ESLint, Node.js LTS/npm. Ini web development; tidak ada React Native, Android Studio, Android SDK, emulator, atau Java JDK.

## Struktur folder

```text
classroom-web/
├─ public/                 # aset publik
├─ src/
│  ├─ app/                 # App, router, providers
│  ├─ components/          # UI reusable: common, layout, forms
│  ├─ features/            # auth, classes, materials, assignments, submissions
│  ├─ hooks/               # custom hooks
│  ├─ lib/                 # firebase client, validators
│  ├─ services/            # adapter Auth/Firestore per domain
│  ├─ data/                # constants, converter, model mapping
│  ├─ pages/               # komposisi halaman route
│  ├─ styles/              # stylesheet global
│  └─ main.jsx             # entry point browser
├─ tests/                  # setup, unit, integration
├─ .env.example
├─ package.json
└─ vite.config.js
```

UI hanya menampilkan dan meneruskan event; hooks mengelola state/use case; services satu-satunya lapisan yang memanggil Firebase; `data` berisi konstanta dan mapper.

## Arsitektur aplikasi

```text
Browser → React Pages/UI → Custom Hooks → Services → Firebase Auth/Firestore
```

`AuthProvider` memantau `onAuthStateChanged`. Page memakai hook, bukan Firebase SDK langsung. Service menangani query, timestamp, normalisasi, dan error. Security Rules tetap menjadi otoritas keamanan, bukan validasi UI.

## Rancangan database Firestore

`users/{uid}`: `displayName`, `email`, `role` (`teacher|student`), `photoURL`, `createdAt`, `updatedAt`.

`classes/{classId}`: `name`, `description`, `joinCode`, `teacherId`, `status` (`active|archived`), `createdAt`, `updatedAt`.

`classes/{classId}/members/{uid}`: `userId`, `role`, `joinedAt`.

`classes/{classId}/materials/{materialId}`: `title`, `description`, `contentUrl`, `createdBy`, `createdAt`, `updatedAt`.

`classes/{classId}/assignments/{assignmentId}`: `title`, `description`, `dueAt`, `createdBy`, `createdAt`, `updatedAt`.

`classes/{classId}/assignments/{assignmentId}/submissions/{uid}`: `studentId`, `answer`, `submittedAt`, `status` (`submitted|late|graded`), `grade`, `feedback`, `updatedAt`.

Ownership ID sengaja disimpan agar rules dan query jelas. Index Firestore dibuat saat query membutuhkannya.

## Keamanan dan fase delivery

Gunakan `VITE_FIREBASE_*`, jangan commit `.env.local`, jangan simpan password di Firestore. Rules mensyaratkan authenticated, membatasi teacher pada resource miliknya dan student pada submission sendiri, memvalidasi role/field, serta default deny. Fase: fondasi → auth → kelas → materi/tugas → submission → rules hardening → testing/polish.
