import React from 'react';
import { NavLink } from 'react-router-dom';
import { HomeIcon, FileTextIcon, UsersIcon, ActivityIcon, LockIcon } from 'lucide-react';

const AdminSidebar = () => {
  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-md">
      <div className="p-5">
        <h2 className="text-xl font-bold text-gray-900">Admin Panel</h2>
      </div>
      <nav className="mt-5">
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            `flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 ${
              isActive ? 'bg-gray-100 text-blue-600' : ''
            }`
          }
        >
          <HomeIcon className="w-5 h-5 mr-3" />
          Dashboard
        </NavLink>
        <NavLink
          to="/admin/materials"
          className={({ isActive }) =>
            `flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 ${
              isActive ? 'bg-gray-100 text-blue-600' : ''
            }`
          }
        >
          <FileTextIcon className="w-5 h-5 mr-3" />
          Materials
        </NavLink>
        <NavLink
          to="/admin/users"
          className={({ isActive }) =>
            `flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 ${
              isActive ? 'bg-gray-100 text-blue-600' : ''
            }`
          }
        >
          <UsersIcon className="w-5 h-5 mr-3" />
          Users
        </NavLink>
        <NavLink
          to="/admin/activity"
          className={({ isActive }) =>
            `flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 ${
              isActive ? 'bg-gray-100 text-blue-600' : ''
            }`
          }
        >
          <ActivityIcon className="w-5 h-5 mr-3" />
          Activity Logs
        </NavLink>
        <NavLink
          to="/admin/access"
          className={({ isActive }) =>
            `flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 ${
              isActive ? 'bg-gray-100 text-blue-600' : ''
            }`
          }
        >
          <LockIcon className="w-5 h-5 mr-3" />
          Access Management
        </NavLink>
      </nav>
    </div>
  );
};

export default AdminSidebar;