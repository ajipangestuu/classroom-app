import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAssignments } from '../../services/assignmentService';
import {
  getSubmissionsByAssignment,
  gradeSubmission,
} from '../../services/submissionService';
import { getClassById } from '../../services/classService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function SubmissionsPage() {
  const { classId } = useParams();
  const [classItem, setClassItem] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [selectedAsgId, setSelectedAsgId] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal grading
  const [gradingSub, setGradingSub] = useState(null);
  const [gradeInput, setGradeInput] = useState('');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [gradeError, setGradeError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadInit = async () => {
      setLoading(true);
      const [cRes, aRes] = await Promise.all([
        getClassById(classId),
        getAssignments(classId),
      ]);

      if (cRes.classItem) setClassItem(cRes.classItem);
      if (aRes.assignments && aRes.assignments.length > 0) {
        setAssignments(aRes.assignments);
        setSelectedAsgId(aRes.assignments[0].id);
      }
      setLoading(false);
    };

    loadInit();
  }, [classId]);

  useEffect(() => {
    if (!selectedAsgId) return;

    const loadSubmissions = async () => {
      const res = await getSubmissionsByAssignment(classId, selectedAsgId);
      if (res.error) setError(res.error);
      else setSubmissions(res.submissions);
    };

    loadSubmissions();
  }, [classId, selectedAsgId]);

  const handleOpenGrade = (sub) => {
    setGradingSub(sub);
    setGradeInput(sub.grade !== null && sub.grade !== undefined ? String(sub.grade) : '');
    setFeedbackInput(sub.feedback || '');
    setGradeError('');
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!gradingSub) return;

    setSubmitting(true);
    setGradeError('');

    const res = await gradeSubmission({
      classId,
      assignmentId: selectedAsgId,
      studentId: gradingSub.studentId,
      grade: gradeInput,
      feedback: feedbackInput,
    });

    setSubmitting(false);

    if (res.error) {
      setGradeError(res.error);
    } else {
      setGradingSub(null);
      // Reload submissions
      const sRes = await getSubmissionsByAssignment(classId, selectedAsgId);
      if (sRes.submissions) setSubmissions(sRes.submissions);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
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
          <span className="text-slate-800">Pengumpulan Siswa</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Penilaian Tugas Siswa</h1>
      </div>

      <Alert type="error" message={error} />

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
          <p className="text-slate-500 mb-2">Belum ada tugas di kelas ini.</p>
          <Link to={`/classes/${classId}/assignments`} className="text-indigo-600 font-medium">
            Buat tugas terlebih dahulu &rarr;
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Select Assignment */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="text-sm font-medium text-slate-700 whitespace-nowrap">
              Pilih Tugas:
            </label>
            <select
              value={selectedAsgId}
              onChange={(e) => setSelectedAsgId(e.target.value)}
              className="w-full sm:w-auto flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {assignments.map((asg) => (
                <option key={asg.id} value={asg.id}>
                  {asg.title}
                </option>
              ))}
            </select>
          </div>

          {/* Submissions Table / Cards */}
          {submissions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-400">
              Belum ada siswa yang mengumpulkan tugas ini.
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="px-5 py-3.5">Nama Siswa</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Jawaban</th>
                      <th className="px-5 py-3.5">Nilai</th>
                      <th className="px-5 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {submissions.map((sub) => (
                      <tr key={sub.id} className="hover:bg-slate-50/50">
                        <td className="px-5 py-4 font-medium text-slate-900">
                          {sub.studentName}
                          <span className="block text-xs font-normal text-slate-400">
                            {sub.studentEmail}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <Badge
                            variant={
                              sub.status === 'graded'
                                ? 'emerald'
                                : sub.status === 'late'
                                ? 'amber'
                                : 'indigo'
                            }
                          >
                            {sub.status === 'graded'
                              ? 'Dinilai'
                              : sub.status === 'late'
                              ? 'Terlambat'
                              : 'Terkumpul'}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 max-w-xs truncate text-slate-600">
                          {sub.answer}
                        </td>
                        <td className="px-5 py-4 font-bold text-slate-800">
                          {sub.grade !== null && sub.grade !== undefined ? (
                            <span className="text-emerald-600">{sub.grade} / 100</span>
                          ) : (
                            <span className="text-slate-400 font-normal">-</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Button
                            variant="outline"
                            className="text-xs"
                            onClick={() => handleOpenGrade(sub)}
                          >
                            {sub.grade !== null && sub.grade !== undefined
                              ? 'Edit Nilai'
                              : 'Beri Nilai'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal Grading */}
      <Modal
        isOpen={Boolean(gradingSub)}
        onClose={() => setGradingSub(null)}
        title={`Nilai Tugas: ${gradingSub?.studentName || ''}`}
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <Alert type="error" message={gradeError} />

          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Jawaban Siswa:
            </span>
            <p className="text-sm text-slate-800 whitespace-pre-wrap">
              {gradingSub?.answer}
            </p>
          </div>

          <Input
            id="grade-input"
            label="Nilai (0 - 100)"
            type="number"
            min="0"
            max="100"
            placeholder="Contoh: 85"
            value={gradeInput}
            onChange={(e) => setGradeInput(e.target.value)}
            required
          />

          <Textarea
            id="feedback-input"
            label="Catatan / Feedback untuk Siswa (Opsional)"
            placeholder="Tuliskan apresiasi atau saran perbaikan..."
            value={feedbackInput}
            onChange={(e) => setFeedbackInput(e.target.value)}
            rows={3}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setGradingSub(null)}
              disabled={submitting}
            >
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Simpan Nilai
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
