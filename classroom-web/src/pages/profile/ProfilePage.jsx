import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';

export default function ProfilePage() {
  const { user, userProfile, isTeacher } = useAuth();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Profil Pengguna</h1>

      <Card className="p-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-2xl uppercase shadow-sm">
            {userProfile?.displayName ? userProfile.displayName.charAt(0) : 'U'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {userProfile?.displayName || user?.displayName || 'Pengguna'}
            </h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <div className="mt-2">
              <Badge variant={isTeacher ? 'purple' : 'indigo'}>
                {isTeacher ? 'Guru (Teacher)' : 'Siswa (Student)'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="pt-5 space-y-3 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-slate-500">User ID:</span>
            <span className="font-mono text-slate-700 text-xs">{user?.uid}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Status Akun:</span>
            <span className="text-emerald-600 font-medium">Aktif</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
