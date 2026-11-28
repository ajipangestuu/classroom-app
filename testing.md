# Testing Plan — Classroom Web Application

Testing memakai Vitest dan React Testing Library untuk aplikasi React web. Tidak memerlukan Android Studio, Android SDK, emulator, atau Java JDK.

## Unit dan integration testing

Unit test menguji validator email/password/deadline, converter Firestore, business logic status `late`, dan component secara terisolasi. Integration test menguji form → hook → service → perubahan UI/navigation, route guard, dashboard, serta CRUD dengan mock service. Firebase SDK di-mock agar test cepat; Firebase Emulator dipakai untuk aturan dan integrasi nyata.

Setup `tests/setup.js`:

```js
import "@testing-library/jest-dom";
```

Perintah:

```bash
npm run test       # watch mode
npm run test:run   # sekali jalan/CI
npx vitest run --coverage
```

## Test Firebase Authentication

| ID | Test case | Expected result |
|---|---|---|
| AUTH-01 | Register dengan nama/email/password valid | Auth sukses, profil `users/{uid}` dibuat, ke dashboard |
| AUTH-02 | Email invalid atau password lemah | Validasi tampil, service tidak dipanggil |
| AUTH-03 | Email sudah terdaftar | Pesan `email already in use` yang ramah |
| AUTH-04 | Login valid | User masuk dashboard |
| AUTH-05 | Login credential salah | Error tampil, tetap di login |
| AUTH-06 | Auth state masih loading | Loading tampil, tidak redirect prematur |
| AUTH-07 | Logout | `signOut` dipanggil, ke `/login` |
| AUTH-08 | Protected route tanpa user | Redirect ke `/login` |
| AUTH-09 | Student membuka route teacher | Akses ditolak dan tidak ada write |

## Test CRUD Firestore

| ID | Test case | Langkah/expected result |
|---|---|---|
| CLASS-01 | Create valid class | Teacher membuat class dengan owner, timestamps, status active |
| CLASS-02 | Create invalid class | Field kosong/terlalu panjang ditolak tanpa write |
| CLASS-03 | Read classes | Dashboard hanya menampilkan kelas sesuai membership |
| CLASS-04 | Update own class | Data berubah dan UI refresh |
| CLASS-05 | Archive class | Status archived dan akses mengikuti policy |
| CLASS-06 | Unauthorized update | Teacher lain/student ditolak oleh rules |
| MATERIAL-01 | Create/read material | Teacher dapat membuat; member dapat membaca |
| MATERIAL-02 | Non-member read | Operasi ditolak |
| ASSIGN-01 | Create assignment | Deadline valid disimpan sebagai timestamp |
| ASSIGN-02 | Update/delete assignment | UI dan data Firestore konsisten |
| SUB-01 | Student submit | Submission berada pada path student yang benar |
| SUB-02 | Submit ulang | Dokumen diperbarui sesuai policy, tidak duplikasi liar |
| SUB-03 | Teacher read submissions | Submission siswa kelas tersebut tampil |
| SUB-04 | Student baca submission orang lain | Operasi ditolak oleh rules |

## Validasi input dan business logic

| ID | Test case | Expected result |
|---|---|---|
| VAL-01 | Trim spasi | Input dinormalisasi |
| VAL-02 | Required field kosong | Error per field tampil |
| VAL-03 | Batas minimum/maksimum | Nilai tepat batas diterima |
| VAL-04 | Melebihi batas | Submit ditolak |
| VAL-05 | Deadline lewat | Status late/closed sesuai policy |
| VAL-06 | Timezone berbeda | Perhitungan deadline konsisten |
| VAL-07 | List kosong | Empty state dan CTA tampil |
| VAL-08 | Service error | Error state tampil tanpa crash |
| VAL-09 | Double submit | Tombol disabled; hanya satu request |
| VAL-10 | Teks HTML/script | Dirender sebagai text aman, bukan HTML executable |

Contoh test component:

```jsx
test("menampilkan error saat email kosong", async () => {
  const user = userEvent.setup();
  render(<LoginForm onSubmit={vi.fn()} />);
  await user.click(screen.getByRole("button", { name: /login/i }));
  expect(screen.getByText(/email wajib diisi/i)).toBeInTheDocument();
});
```

Gunakan role/label/text yang terlihat user, bukan detail implementasi internal.

## Testing Firebase Security Rules

Dengan Firebase Emulator/project development, verifikasi: unauthenticated tidak dapat membaca/menulis; teacher hanya resource `teacherId` miliknya; member dapat membaca kelas; student hanya submission UID sendiri; student tidak dapat mengubah role/ownership; field wajib, tipe, dan enum invalid ditolak. Setiap rules test harus memiliki skenario allow dan deny.

## Definition of done per fitur

Fitur selesai jika unit dan integration test tersedia, loading/success/empty/error diuji, unauthorized case tersedia, rules terkait lulus, `npm run test:run` lulus, `npm run build` lulus, dan alur diuji pada desktop serta mobile browser viewport.

## Urutan testing

```text
validator/helper → component UI → integration mock → Emulator/Rules → build → browser smoke test
```

Smoke test: register, logout, login, teacher membuat kelas, student bergabung, teacher membuat tugas, student submit, teacher melihat submission, refresh, lalu logout.
