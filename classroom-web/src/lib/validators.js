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

