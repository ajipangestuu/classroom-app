import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  getClassById,
  getClassMembers,
  archiveClass,
} from '../../services/classService';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import Alert from '../../components/common/Alert';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ClassDetailPage() {
  const { classId } = useParams();
  const { isTeacher } = useAuth();
  const [classItem, setClassItem] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [classRes, membersRes] = await Promise.all([
        getClassById(classId),
        getClassMembers(classId),
      ]);

      if (classRes.error) {
        setError(classRes.error);
      } else {
        setClassItem(classRes.classItem);
      }

      if (membersRes.members) {
        setMembers(membersRes.members);
      }
      setLoading(false);
    };

    load();
  }, [classId]);

  const handleCopyCode = () => {
    if (classItem?.joinCode) {
      navigator.clipboard.writeText(classItem.joinCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleArchive = async () => {
    if (window.confirm('Yakin ingin mengarsipkan kelas ini?')) {
      const res = await archiveClass(classId);
      if (!res.error) {
        setClassItem((prev) => ({ ...prev, status: 'archived' }));
      }
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !classItem) {
    return (
      <div className="py-10">
        <Alert type="error" message={error || 'Kelas tidak ditemukan.'} />
        <Link to="/dashboard" className="mt-4 inline-block text-indigo-600 font-medium">
          &larr; Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-indigo-600 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-sm">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={classItem.status === 'archived' ? 'slate' : 'emerald'}>
              {classItem.status === 'archived' ? 'Diarsipkan' : 'Aktif'}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {classItem.name}
          </h1>
          <p className="mt-2 text-indigo-100 text-sm sm:text-base leading-relaxed">
            {classItem.description || 'Tidak ada deskripsi'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-lg flex items-center gap-2">
              <span className="text-indigo-200">Kode Kelas:</span>
              <span className="font-mono font-bold tracking-wider">{classItem.joinCode}</span>
              <button
                onClick={handleCopyCode}
                className="ml-1 text-xs bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded cursor-pointer transition-colors"
              >
                {copied ? 'Tersalin!' : 'Salin'}
              </button>
            </div>
            {isTeacher && classItem.status !== 'archived' && (
              <button
                onClick={handleArchive}
                className="text-xs text-indigo-200 hover:text-white underline cursor-pointer"
              >
                Arsipkan Kelas
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex border-b border-slate-200 gap-2 sm:gap-6 text-sm font-medium">
        <Link to={`/classes/${classId}`} className="pb-3 border-b-2 border-indigo-600 text-indigo-600">
          Ringkasan
        </Link>
        <Link to={`/classes/${classId}/materials`} className="pb-3 text-slate-500 hover:text-slate-800 transition-colors">
          Materi
        </Link>
        <Link to={`/classes/${classId}/assignments`} className="pb-3 text-slate-500 hover:text-slate-800 transition-colors">
          Tugas
        </Link>
        {isTeacher && (
          <Link to={`/classes/${classId}/submissions`} className="pb-3 text-slate-500 hover:text-slate-800 transition-colors">
            Pengumpulan Siswa
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <h3 className="font-semibold text-slate-900 mb-3">Menu Cepat Pembelajaran</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to={`/classes/${classId}/materials`}
                className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/30 transition-all flex items-center justify-between"
              >
                <div>
                  <h4 className="font-medium text-slate-900">📚 Materi Belajar</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Akses materi bacaan dan tautan</p>
                </div>
                <span className="text-indigo-600 font-bold">&rarr;</span>
              </Link>
              <Link
                to={`/classes/${classId}/assignments`}
                className="p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/30 transition-all flex items-center justify-between"
              >
                <div>
                  <h4 className="font-medium text-slate-900">📝 Tugas & Deadline</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Lihat tugas dan batas pengumpulan</p>
                </div>
                <span className="text-indigo-600 font-bold">&rarr;</span>
              </Link>
            </div>
          </Card>
        </div>

        <div>
          <Card>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <h3 className="font-semibold text-slate-900">
                Anggota Kelas ({members.length})
              </h3>
            </div>
            {members.length === 0 ? (
              <p className="text-sm text-slate-400">Belum ada anggota.</p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs uppercase">
                        {m.displayName ? m.displayName.charAt(0) : 'U'}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800 leading-tight">
                          {m.displayName}
                        </p>
                        <p className="text-xs text-slate-400">{m.email}</p>
                      </div>
                    </div>
                    <Badge variant={m.role === 'teacher' ? 'purple' : 'slate'}>
                      {m.role === 'teacher' ? 'Guru' : 'Siswa'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

