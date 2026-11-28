import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getAssignmentById } from '../../services/assignmentService';
import {
  submitAssignment,
  getStudentSubmission,
} from '../../services/submissionService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AssignmentDetailPage() {
  const { classId, assignmentId } = useParams();
  const { user, isTeacher, isStudent } = useAuth();
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const aRes = await getAssignmentById(classId, assignmentId);
      if (aRes.assignment) {
        setAssignment(aRes.assignment);

        if (isStudent && user) {
          const sRes = await getStudentSubmission(classId, assignmentId, user.uid);
          if (sRes.submission) {
            setSubmission(sRes.submission);
            setAnswer(sRes.submission.answer || '');
          }
        }
      } else {
        setError(aRes.error || 'Tugas tidak ditemukan.');
      }
      setLoading(false);
    };

    load();
  }, [classId, assignmentId, user, isStudent]);

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!answer.trim()) {
      setError('Jawaban tidak boleh kosong.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    const res = await submitAssignment({
      classId,
      assignmentId,
      studentId: user.uid,
      answer,
      dueAt: assignment.dueAt ? assignment.dueAt.toDate() : null,
    });

    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else {
      setSubmission(res.submission);
      setSuccess('Jawaban tugas berhasil dikumpulkan!');
    }
  };

  const formatDeadline = (ts) => {
    if (!ts) return '-';
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    return date.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="py-10">
        <Alert type="error" message={error} />
        <Link to={`/classes/${classId}/assignments`} className="mt-4 inline-block text-indigo-600">
          &larr; Kembali ke Daftar Tugas
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Navigation */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link to={`/classes/${classId}`} className="hover:text-indigo-600">
          Kelas
        </Link>
        <span>/</span>
        <Link to={`/classes/${classId}/assignments`} className="hover:text-indigo-600">
          Tugas
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate">{assignment.title}</span>
      </div>

      <Alert type="error" message={error} />
      <Alert type="success" message={success} />

      {/* Assignment Overview */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{assignment.title}</h1>
            <div className="mt-2 text-sm text-amber-700 font-medium">
              ⏰ Batas Pengumpulan: {formatDeadline(assignment.dueAt)}
            </div>
          </div>
          {isTeacher && (
            <Link
              to={`/classes/${classId}/submissions`}
              className="inline-flex items-center text-sm font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-3.5 py-1.5 rounded-lg"
            >
              Lihat Pengumpulan Siswa &rarr;
            </Link>
          )}
        </div>

        <div className="pt-4 text-slate-700 whitespace-pre-wrap leading-relaxed">
          {assignment.description || 'Tidak ada deskripsi/petunjuk khusus.'}
        </div>
      </Card>

      {/* Student Submission Form */}
      {isStudent && (
        <Card>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Tugas Anda</h2>
            {submission && (
              <Badge
                variant={
                  submission.status === 'graded'
                    ? 'emerald'
                    : submission.status === 'late'
                    ? 'amber'
                    : 'indigo'
                }
              >
                {submission.status === 'graded'
                  ? 'Sudah Dinilai'
                  : submission.status === 'late'
                  ? 'Terkumpul Terlambat'
                  : 'Sudah Dikumpulkan'}
              </Badge>
            )}
          </div>

          {/* Graded Feedback Card if graded */}
          {submission?.grade !== null && submission?.grade !== undefined && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-emerald-900">Nilai:</span>
                <span className="text-2xl font-bold text-emerald-700">
                  {submission.grade} / 100
                </span>
              </div>
              {submission.feedback && (
                <div className="mt-2 text-sm text-emerald-800">
                  <span className="font-medium">Catatan Guru:</span> {submission.feedback}
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmitAnswer} className="space-y-4">
            <Textarea
              id="student-answer"
              label="Tuliskan Jawaban atau Tautan Tugas Anda"
              placeholder="Ketikkan teks jawaban, rangkuman, atau tempel link dokumen Anda di sini..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={6}
              disabled={submission?.status === 'graded'}
              required
            />

            {submission?.status !== 'graded' && (
              <Button type="submit" variant="primary" isLoading={submitting}>
                {submission ? 'Perbarui Jawaban' : 'Kumpulkan Tugas'}
              </Button>
            )}
          </form>
        </Card>
      )}
    </div>
  );
}
