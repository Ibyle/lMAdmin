import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookIcon } from 'lucide-react';
export function App() {
  const navigate = useNavigate();
  return <div className="flex w-full min-h-screen bg-gray-100">
      <div className="w-full max-w-3xl mx-auto my-16 px-4">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="bg-[#003366] text-white p-8 text-center">
            <BookIcon className="w-16 h-16 mx-auto mb-4" />
            <h1 className="text-3xl font-bold">E-Library Admin Portal</h1>
            <p className="mt-2 text-gray-200">
              Manage your e-library content and users
            </p>
          </div>
          <div className="p-8">
            <div className="text-center mb-8">
              <p className="text-gray-600">
                Welcome to the E-Library admin portal. Please click the button
                below to access the admin dashboard.
              </p>
            </div>
            <div className="flex justify-center">
              <button onClick={() => navigate('/admin')} className="px-6 py-3 bg-[#003366] text-white font-medium rounded-md hover:bg-blue-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                Access Admin Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>;
}