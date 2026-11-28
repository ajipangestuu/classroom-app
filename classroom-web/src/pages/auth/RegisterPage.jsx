import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  validateEmail,
  validatePassword,
  validateName,
  validateRole,
} from '../../lib/validators';
import { ROLES } from '../../data/constants';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Alert from '../../components/common/Alert';

export default function RegisterPage() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.STUDENT);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    const nameErr = validateName(displayName);
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    const roleErr = validateRole(role);

    if (nameErr || emailErr || passErr || roleErr) {
      setErrors({
        displayName: nameErr,
        email: emailErr,
        password: passErr,
        role: roleErr,
      });
      return;
    }

    setErrors({});
    setLoading(true);

    const { error } = await register({
      email,
      password,
      displayName,
      role,
    });
    setLoading(false);

    if (error) {
      setAuthError(error);
    } else {
      navigate('/dashboard', { replace: true });
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-indigo-600 text-white items-center justify-center font-bold text-2xl mb-3 shadow-sm">
            C
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Buat Akun Baru
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Mulai belajar atau mengajar di Classroom
          </p>
        </div>

        <Alert type="error" message={authError} className="mb-4" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="input-name"
            label="Nama Lengkap"
            placeholder="Contoh: Budi Santoso"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            error={errors.displayName}
            required
          />

          <Input
            id="input-email"
            label="Email"
            type="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />

          <Input
            id="input-password"
            label="Password"
            type="password"
            placeholder="Minimal 6 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />

          <Select
            id="select-role"
            label="Peran / Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            options={[
              { value: ROLES.STUDENT, label: 'Siswa (Student)' },
              { value: ROLES.TEACHER, label: 'Guru (Teacher)' },
            ]}
            error={errors.role}
            required
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isLoading={loading}
          >
            Daftar
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="font-medium text-indigo-600 hover:text-indigo-500"
          >
            Masuk sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}

