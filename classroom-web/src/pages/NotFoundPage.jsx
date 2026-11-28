import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <h1 className="text-6xl font-bold text-indigo-600">404</h1>
      <h2 className="text-xl font-semibold text-slate-800 mt-2">Halaman Tidak Ditemukan</h2>
      <p className="text-sm text-slate-500 mt-1 mb-6">
        Halaman yang Anda tuju tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        to="/dashboard"
        className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
