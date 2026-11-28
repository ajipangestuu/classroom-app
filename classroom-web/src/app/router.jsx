import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from './guards/ProtectedRoute';
import RoleRoute from './guards/RoleRoute';
import PublicOnlyRoute from './guards/PublicOnlyRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import ClassDetailPage from '../pages/classes/ClassDetailPage';
import MaterialsPage from '../pages/classes/MaterialsPage';
import AssignmentsPage from '../pages/classes/AssignmentsPage';
import AssignmentDetailPage from '../pages/classes/AssignmentDetailPage';
import SubmissionsPage from '../pages/classes/SubmissionsPage';
import ProfilePage from '../pages/profile/ProfilePage';
import NotFoundPage from '../pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'login',
        element: (
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: 'register',
        element: (
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'classes/:classId',
        element: (
          <ProtectedRoute>
            <ClassDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'classes/:classId/materials',
        element: (
          <ProtectedRoute>
            <MaterialsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'classes/:classId/assignments',
        element: (
          <ProtectedRoute>
            <AssignmentsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'classes/:classId/assignments/:assignmentId',
        element: (
          <ProtectedRoute>
            <AssignmentDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'classes/:classId/submissions',
        element: (
          <ProtectedRoute>
            <RoleRoute allowedRoles={['teacher']}>
              <SubmissionsPage />
            </RoleRoute>
          </ProtectedRoute>
        ),
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
