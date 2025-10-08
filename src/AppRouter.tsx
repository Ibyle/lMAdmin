import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { App } from './App';
import AdminDashboard from './pages/AdminDashboard';
import AdminMaterialsManagement from './pages/AdminMaterialsManagement';
import AdminAddMaterial from './pages/AdminAddMaterial';
import AdminUserManagement from './pages/AdminUserManagement';
import AdminActivityLogs from './pages/AdminActivityLogs';
import AdminAccessManagement from './pages/AdminAccessManagement';
import MaterialView from './pages/MaterialView';
import AdminEditMaterial from './pages/AdminEditMaterial';
import AdminLayout from './components/AdminLayout';
import UserView from './pages/UserView';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/materials"
          element={
            <AdminLayout>
              <AdminMaterialsManagement />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/materials/add"
          element={
            <AdminLayout>
              <AdminAddMaterial />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/materials/edit/:id"
          element={
            <AdminLayout>
              <AdminEditMaterial />
            </AdminLayout>
          }
        />
        <Route
          path="/material/:id"
          element={
            <AdminLayout>
              <MaterialView />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminLayout>
              <AdminUserManagement />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/users/:id"
          element={
            <AdminLayout>
              <UserView />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/activity"
          element={
            <AdminLayout>
              <AdminActivityLogs />
            </AdminLayout>
          }
        />
        <Route
          path="/admin/access"
          element={
            <AdminLayout>
              <AdminAccessManagement />
            </AdminLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}