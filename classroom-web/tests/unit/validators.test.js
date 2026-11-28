import { describe, test, expect } from 'vitest';
import {
  validateEmail,
  validatePassword,
  validateName,
  validateRole,
  validateClassCode,
  validateClassName,
  validateAssignmentTitle,
  validateDueDate,
  calculateSubmissionStatus,
  trimInput,
} from '../../src/lib/validators';

describe('Validators Unit Tests', () => {
  describe('trimInput', () => {
    test('VAL-01: Trim spasi dari input string', () => {
      expect(trimInput('   budi@gmail.com   ')).toBe('budi@gmail.com');
      expect(trimInput(123)).toBe(123);
    });
  });

  describe('validateEmail', () => {
    test('Email valid mengembalikan null', () => {
      expect(validateEmail('guru@sekolah.sch.id')).toBeNull();
      expect(validateEmail('siswa123@gmail.com')).toBeNull();
    });

    test('VAL-02: Email kosong mengembalikan pesan error', () => {
      expect(validateEmail('')).toBe('Email wajib diisi');
      expect(validateEmail('   ')).toBe('Email wajib diisi');
    });

    test('Email format salah ditolak', () => {
      expect(validateEmail('bukan-email')).toBe('Format email tidak valid');
      expect(validateEmail('test@')).toBe('Format email tidak valid');
    });
  });

  describe('validatePassword', () => {
    test('Password >= 6 karakter valid', () => {
      expect(validatePassword('123456')).toBeNull();
      expect(validatePassword('P@ssw0rd!')).toBeNull();
    });

    test('VAL-03 & VAL-04: Password < 6 karakter ditolak', () => {
      expect(validatePassword('12345')).toBe('Password minimal 6 karakter');
      expect(validatePassword('')).toBe('Password wajib diisi');
    });
  });

  describe('validateName', () => {
    test('Nama valid mengembalikan null', () => {
      expect(validateName('Budi Santoso')).toBeNull();
    });

    test('Nama kosong atau terlalu pendek ditolak', () => {
      expect(validateName('')).toBe('Nama wajib diisi');
      expect(validateName('A')).toBe('Nama minimal 2 karakter');
    });
  });

  describe('validateRole', () => {
    test('Role teacher dan student valid', () => {
      expect(validateRole('teacher')).toBeNull();
      expect(validateRole('student')).toBeNull();
    });

    test('Role tidak valid ditolak', () => {
      expect(validateRole('admin')).toBe('Role tidak valid');
      expect(validateRole('')).toBe('Role wajib dipilih');
    });
  });

  describe('validateClassCode', () => {
    test('Kode 6 karakter alfanumerik valid', () => {
      expect(validateClassCode('ABC123')).toBeNull();
      expect(validateClassCode('mtk10a')).toBeNull();
    });

    test('Kode tidak 6 karakter atau simbol ditolak', () => {
      expect(validateClassCode('AB12')).toBe('Kode kelas harus 6 karakter alfanumerik');
      expect(validateClassCode('AB12345')).toBe('Kode kelas harus 6 karakter alfanumerik');
      expect(validateClassCode('AB-123')).toBe('Kode kelas harus 6 karakter alfanumerik');
    });
  });

  describe('calculateSubmissionStatus', () => {
    test('VAL-05: Pengumpulan sebelum deadline status submitted', () => {
      const deadline = new Date(Date.now() + 1000 * 60 * 60); // 1 jam ke depan
      const now = new Date();
      expect(calculateSubmissionStatus(deadline, now)).toBe('submitted');
    });

    test('VAL-05: Pengumpulan setelah deadline status late', () => {
      const deadline = new Date(Date.now() - 1000 * 60 * 60); // 1 jam lalu
      const now = new Date();
      expect(calculateSubmissionStatus(deadline, now)).toBe('late');
    });
  });
});
