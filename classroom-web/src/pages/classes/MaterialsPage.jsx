import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  getMaterials,
  createMaterial,
  deleteMaterial,
} from '../../services/materialService';
import { getClassById } from '../../services/classService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Alert from '../../components/common/Alert';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MaterialsPage() {
  const { classId } = useParams();
  const { user, isTeacher } = useAuth();
  const [classItem, setClassItem] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [contentUrl, setContentUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const [cRes, mRes] = await Promise.all([
      getClassById(classId),
      getMaterials(classId),
    ]);

    if (cRes.classItem) setClassItem(cRes.classItem);
    if (mRes.materials) setMaterials(mRes.materials);
    if (mRes.error) setError(mRes.error);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [classId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Judul materi wajib diisi.');
      return;
    }

    setSubmitting(true);
    const res = await createMaterial(classId, user.uid, {
      title,
      description: desc,
      contentUrl,
    });
    setSubmitting(false);

    if (res.error) {
      setFormError(res.error);
    } else {
      setIsModalOpen(false);
      setTitle('');
      setDesc('');
      setContentUrl('');
      loadData();
    }
  };

  const handleDelete = async (matId) => {
    if (window.confirm('Hapus materi ini?')) {
      await deleteMaterial(classId, matId);
      loadData();
    }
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
            <span className="text-slate-800">Materi</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Materi Pembelajaran</h1>
        </div>
        {isTeacher && (
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            + Tambah Materi
          </Button>
        )}
      </div>

      <Alert type="error" message={error} />

      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      ) : materials.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
          <p className="text-slate-500 mb-4">Belum ada materi pembelajaran yang dibagikan.</p>
          {isTeacher && (
            <Button variant="primary" onClick={() => setIsModalOpen(true)}>
              Tambah Materi Pertama
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {materials.map((mat) => (
            <Card key={mat.id} className="relative">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{mat.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">
                    {mat.description || 'Tidak ada deskripsi'}
                  </p>
                  {mat.contentUrl && (
                    <div className="mt-3">
                      <a
                        href={mat.contentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        🔗 Buka Tautan Materi &rarr;
                      </a>
                    </div>
                  )}
                </div>

                {isTeacher && (
                  <button
                    onClick={() => handleDelete(mat.id)}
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

      {/* Modal Add Material */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Tambah Materi Baru"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Alert type="error" message={formError} />
          <Input
            id="mat-title"
            label="Judul Materi"
            placeholder="Contoh: Modul 1 - Pengantar Aljabar"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Textarea
            id="mat-desc"
            label="Deskripsi / Catatan"
            placeholder="Jelaskan poin-poin materi atau instruksi bacaan..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
          />
          <Input
            id="mat-url"
            label="Tautan Konten / Dokumen (Opsional)"
            placeholder="https://drive.google.com/... atau https://youtube.com/..."
            value={contentUrl}
            onChange={(e) => setContentUrl(e.target.value)}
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
              Simpan Materi
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

