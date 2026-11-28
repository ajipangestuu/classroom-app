import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function RoleRoute({ allowedRoles = [], children }) {
  const { user, role, loading } = useAuth();

  if (loading) return <div className="p-10 text-center">Memuat sesi...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

