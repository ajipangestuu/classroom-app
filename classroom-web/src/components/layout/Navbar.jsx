import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Badge from '../common/Badge';

export default function Navbar() {
  const { user, userProfile, isTeacher, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                C
              </span>
              <span className="font-semibold text-slate-900 text-lg tracking-tight">
                Classroom Web
              </span>
            </Link>
            {userProfile?.role && (
              <Badge variant={isTeacher ? 'purple' : 'indigo'} className="hidden sm:inline-flex">
                {isTeacher ? 'Teacher' : 'Student'}
              </Badge>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-3 sm:gap-4">
              <Link to="/dashboard" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
                Dashboard
              </Link>
              <Link to="/profile" className="text-sm font-medium text-slate-600 hover:text-indigo-600 hidden sm:inline">
                Profil
              </Link>
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <span className="text-sm font-medium text-slate-800 max-w-[120px] sm:max-w-[160px] truncate">
                  {userProfile?.displayName || user.displayName || user.email}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded-md transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-indigo-600">
                Masuk
              </Link>
              <Link to="/register" className="text-sm font-medium bg-indigo-600 text-white px-3.5 py-1.5 rounded-lg hover:bg-indigo-700">
                Daftar
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

