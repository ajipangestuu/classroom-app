import React from 'react';

export default function Alert({ type = 'error', message, className = '' }) {
  if (!message) return null;

  const styles = {
    error: 'bg-rose-50 text-rose-700 border-rose-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <div className={`rounded-lg border p-3.5 text-sm ${styles[type] || styles.error} ${className}`}>
      {message}
    </div>
  );
}

