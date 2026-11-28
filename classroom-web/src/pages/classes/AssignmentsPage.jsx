import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  getAssignments,
  createAssignment,
  deleteAssignment,
} from '../../services/assignmentService';
import { getClassById } from '../../services/classService';
import { validateAssignmentTitle, validateDueDate } from '../../lib/validators';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AssignmentsPage() {
  const { classId } = useParams();
  const { user, isTeacher } = useAuth();
  const [classItem, setClassItem] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    const [cRes, aRes] = await Promise.all([
      getClassById(classId),
      getAssignments(classId),
    ]);

    if (cRes.classItem) setClassItem(cRes.classItem);
    if (aRes.assignments) setAssignments(aRes.assignments);
    if (aRes.error) setError(aRes.error);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [classId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');

    const titleErr = validateAssignmentTitle(title);
    const dueErr = validateDueDate(dueAt);

    if (titleErr || dueErr) {
      setFormError(titleErr || dueErr);
      return;
    }

    setSubmitting(true);
    const res = await createAssignment(classId, user.uid, {
      title,
      description: desc,
      dueAt: new Date(dueAt),
    });
    setSubmitting(false);

    if (res.error) {
      setFormError(res.error);
    } else {
      setIsModalOpen(false);
      setTitle('');
      setDesc('');
      setDueAt('');
      loadData();
    }
  };

  const handleDelete = async (e, asgId) => {
    e.stopPropagation();
    if (window.confirm('Yakin ingin menghapus tugas ini?')) {
      await deleteAssignment(classId, asgId);
      loadData();
    }
  };

  const formatDeadline = (ts) => {
    if (!ts) return 'Tidak ada deadline';
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link to="/dashboard" className="hover:text-indigo-600">
              Dashboard
            </Link>
            <span>/</span>
            <Link to={`/classes/${classId}`} className="hover:text-indigo-600 font-medium">
              {classItem?.name || 'Detail Kelas'}
            </Link>
            <span>/</span>
            <span className="text-slate-800">Tugas</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Daftar Tugas</h1>
        </div>
        {isTeacher && (
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            + Buat Tugas Baru
          </Button>
        )}
      </div>

      <Alert type="error" message={error} />

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
          <p className="text-slate-500 mb-4">Belum ada tugas yang diberikan di kelas ini.</p>
          {isTeacher && (
            <Button variant="primary" onClick={() => setIsModalOpen(true)}>
              Buat Tugas Pertama
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((asg) => (
            <Card
              key={asg.id}
              onClick={() => navigate(`/classes/${classId}/assignments/${asg.id}`)}
              className="flex items-center justify-between gap-4 cursor-pointer hover:border-indigo-400"
            >
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{asg.title}</h3>
                <p className="text-sm text-slate-500 line-clamp-1 mt-0.5">
                  {asg.description || 'Tidak ada petunjuk tambahan'}
                </p>
                <div className="mt-2 text-xs text-amber-700 font-medium flex items-center gap-1.5">
                  <span>⏰ Batas Waktu:</span>
                  <span>{formatDeadline(asg.dueAt)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-indigo-600 font-medium text-sm hidden sm:inline">
                  Lihat Rincian &rarr;
                </span>
                {isTeacher && (
                  <button
                    onClick={(e) => handleDelete(e, asg.id)}
                    className="text-xs text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Add Assignment */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Buat Tugas Baru"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Alert type="error" message={formError} />
          <Input
            id="asg-title"
            label="Judul Tugas"
            placeholder="Contoh: Latihan Soal Bab 3"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Textarea
            id="asg-desc"
            label="Petunjuk / Deskripsi Tugas"
            placeholder="Tuliskan petunjuk pengerjaan dan format jawaban..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
          />
          <Input
            id="asg-due"
            label="Tenggat Waktu (Deadline)"
            type="datetime-local"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={submitting}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Buat Tugas
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

