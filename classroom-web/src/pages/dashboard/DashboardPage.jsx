import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  getTeacherClasses,
  getStudentClasses,
  createClass,
  joinClassByCode,
} from '../../services/classService';
import { validateClassName, validateClassCode } from '../../lib/validators';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DashboardPage() {
  const { user, isTeacher, isStudent } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);

  // Forms
  const [newClassName, setNewClassName] = useState('');
  const [newClassDesc, setNewClassDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const fetchClasses = async () => {
    if (!user) return;
    setLoading(true);
    setError('');

    let res;
    if (isTeacher) {
      res = await getTeacherClasses(user.uid);
    } else {
      res = await getStudentClasses(user.uid);
    }

    if (res.error) {
      setError(res.error);
    } else {
      setClasses(res.classes);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchClasses();
  }, [user, isTeacher]);

  const handleCreateClass = async (e) => {
    e.preventDefault();
    setFormError('');

    const nameErr = validateClassName(newClassName);
    if (nameErr) {
      setFormError(nameErr);
      return;
    }

    setSubmitting(true);
    const { classItem, error: err } = await createClass(user.uid, {
      name: newClassName,
      description: newClassDesc,
    });
    setSubmitting(false);

    if (err) {
      setFormError(err);
    } else {
      setIsCreateOpen(false);
      setNewClassName('');
      setNewClassDesc('');
      fetchClasses();
      navigate(`/classes/${classItem.id}`);
    }
  };

  const handleJoinClass = async (e) => {
    e.preventDefault();
    setFormError('');

    const codeErr = validateClassCode(joinCode);
    if (codeErr) {
      setFormError(codeErr);
      return;
    }

    setSubmitting(true);
    const { classItem, error: err } = await joinClassByCode(user.uid, joinCode);
    setSubmitting(false);

    if (err) {
      setFormError(err);
    } else {
      setIsJoinOpen(false);
      setJoinCode('');
      fetchClasses();
      navigate(`/classes/${classItem.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Kelas</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isTeacher
              ? 'Kelola kelas pembelajaran, materi, dan tugas siswa Anda.'
              : 'Pantau kelas yang Anda ikuti dan kumpulkan tugas tepat waktu.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isTeacher && (
            <Button
              variant="primary"
              onClick={() => {
                setFormError('');
                setIsCreateOpen(true);
              }}
            >
              + Buat Kelas Baru
            </Button>
          )}
          {isStudent && (
            <Button
              variant="primary"
              onClick={() => {
                setFormError('');
                setIsJoinOpen(true);
              }}
            >
              + Gabung Kelas
            </Button>
          )}
        </div>
      </div>

      <Alert type="error" message={error} />

      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : classes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
          <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            📚
          </div>
          <h3 className="text-lg font-semibold text-slate-800">Belum ada kelas</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-6">
            {isTeacher
              ? 'Anda belum memiliki kelas. Buat kelas pertama Anda sekarang.'
              : 'Anda belum bergabung dengan kelas apapun. Masukkan kode kelas dari guru Anda.'}
          </p>
          {isTeacher ? (
            <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
              Buat Kelas Sekarang
            </Button>
          ) : (
            <Button variant="primary" onClick={() => setIsJoinOpen(true)}>
              Gabung Kelas Sekarang
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {classes.map((cls) => (
            <Card
              key={cls.id}
              onClick={() => navigate(`/classes/${cls.id}`)}
              className="flex flex-col justify-between h-48 border-t-4 border-t-indigo-600"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900 text-lg line-clamp-1">
                    {cls.name}
                  </h3>
                  <Badge variant={cls.status === 'archived' ? 'slate' : 'emerald'}>
                    {cls.status === 'archived' ? 'Arsip' : 'Aktif'}
                  </Badge>
                </div>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                  {cls.description || 'Tidak ada deskripsi'}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                {isTeacher && (
                  <div>
                    Kode:{' '}
                    <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">
                      {cls.joinCode}
                    </span>
                  </div>
                )}
                <span className="text-indigo-600 font-medium">Buka Kelas &rarr;</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Buat Kelas */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Buat Kelas Baru"
      >
        <form onSubmit={handleCreateClass} className="space-y-4">
          <Alert type="error" message={formError} />
          <Input
            id="class-name"
            label="Nama Kelas"
            placeholder="Contoh: Matematika Wajib X-A"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            required
          />
          <Textarea
            id="class-desc"
            label="Deskripsi (Opsional)"
            placeholder="Jelaskan ringkasan materi atau tujuan kelas"
            value={newClassDesc}
            onChange={(e) => setNewClassDesc(e.target.value)}
            rows={3}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
              disabled={submitting}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Buat Kelas
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Gabung Kelas */}
      <Modal
        isOpen={isJoinOpen}
        onClose={() => setIsJoinOpen(false)}
        title="Gabung ke Kelas"
      >
        <form onSubmit={handleJoinClass} className="space-y-4">
          <Alert type="error" message={formError} />
          <Input
            id="join-code"
            label="Kode Kelas (6 Karakter)"
            placeholder="Contoh: ABC123"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={6}
            helperText="Mintalah 6 digit kode kelas kepada guru Anda"
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsJoinOpen(false)}
              disabled={submitting}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Gabung
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

