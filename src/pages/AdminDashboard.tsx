import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpenIcon, UsersIcon, ClipboardListIcon, PlusIcon, BookIcon, ClockIcon, CheckCircleIcon, BarChart2Icon, FileTextIcon, VideoIcon, FileIcon } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalMaterials: 0,
    totalUsers: 0,
    activeUsers: 0,
    completedReadings: 0,
    materialsAddedThisMonth: 0,
    newUsersThisMonth: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [materialTypes, setMaterialTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      try {
        // Fetch stats
        const statsResponse = await fetch('http://localhost/elibrary_api/dashboard_stats.php', {
          method: 'GET',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
        });
        const statsText = await statsResponse.text();
        let statsData;
        try {
          statsData = JSON.parse(statsText);
        } catch (parseError) {
          console.error('Stats JSON Parse error:', parseError);
          throw new Error(`Invalid JSON response: ${statsText.slice(0, 100)}`);
        }
        if (!statsResponse.ok) {
          throw new Error(`Stats HTTP error! Status: ${statsResponse.status}, Message: ${statsData.error || statsText}`);
        }
        setStats(statsData);

        // Fetch recent activities
        const activitiesResponse = await fetch('http://localhost/elibrary_api/activity_logs.php?page=1&limit=4', {
          method: 'GET',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
        });
        const activitiesText = await activitiesResponse.text();
        let activitiesData;
        try {
          activitiesData = JSON.parse(activitiesText);
        } catch (parseError) {
          console.error('Activities JSON Parse error:', parseError);
          throw new Error(`Invalid JSON response: ${activitiesText.slice(0, 100)}`);
        }
        if (!activitiesResponse.ok) {
          throw new Error(`Activities HTTP error! Status: ${activitiesResponse.status}, Message: ${activitiesData.error || activitiesText}`);
        }
        if (activitiesData.logs && Array.isArray(activitiesData.logs)) {
          setRecentActivities(activitiesData.logs.map(log => ({
            id: log.id,
            user: log.userName,
            action: log.action,
            material: log.materialTitle || '',
            time: new Date(log.timestamp).toLocaleString(),
          })));
        }

        // Fetch material types
        const materialTypesResponse = await fetch('http://localhost/elibrary_api/material_types.php', {
          method: 'GET',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
        });
        const materialTypesText = await materialTypesResponse.text();
        let materialTypesData;
        try {
          materialTypesData = JSON.parse(materialTypesText);
        } catch (parseError) {
          console.error('Material Types JSON Parse error:', parseError);
          throw new Error(`Invalid JSON response: ${materialTypesText.slice(0, 100)}`);
        }
        if (!materialTypesResponse.ok) {
          throw new Error(`Material Types HTTP error! Status: ${materialTypesResponse.status}, Message: ${materialTypesData.error || materialTypesText}`);
        }
        if (Array.isArray(materialTypesData)) {
          setMaterialTypes(materialTypesData.map(item => ({
            type: item.type,
            count: item.count,
            icon: item.type === 'PDF' ? <FileTextIcon className="w-4 h-4 mr-2" /> :
                  item.type === 'Video' ? <VideoIcon className="w-4 h-4 mr-2" /> :
                  item.type === 'Word' ? <FileIcon className="w-4 h-4 mr-2" /> :
                  item.type === 'Slides' ? <ClipboardListIcon className="w-4 h-4 mr-2" /> :
                  <FileIcon className="w-4 h-4 mr-2" />,
          })));
        }
      } catch (err) {
        console.error('Fetch error:', err);
        if (err.name === 'AbortError') {
          setError('Request timed out. Please try again later.');
        } else if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
          setError('Unable to connect to the server. Please ensure the XAMPP server is running on port 80.');
        } else {
          setError(`Error: ${err.message}`);
        }
      } finally {
        clearTimeout(timeoutId);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <div className="flex items-center">
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">Admin</span>
              <img
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                alt="Admin profile"
                className="h-8 w-8 rounded-full ml-4"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick action buttons */}
        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-700 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/admin/materials/add')}
              className="flex items-center justify-center py-4 px-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <PlusIcon className="w-5 h-5 mr-2 text-blue-600" />
              <span>Add New Material</span>
            </button>
            <button
              onClick={() => navigate('/admin/materials')}
              className="flex items-center justify-center py-4 px-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <BookOpenIcon className="w-5 h-5 mr-2 text-indigo-600" />
              <span>Manage Materials</span>
            </button>
            <button
              onClick={() => navigate('/admin/users')}
              className="flex items-center justify-center py-4 px-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <UsersIcon className="w-5 h-5 mr-2 text-green-600" />
              <span>Manage Users</span>
            </button>
            <button
              onClick={() => navigate('/admin/activity')}
              className="flex items-center justify-center py-4 px-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <ClockIcon className="w-5 h-5 mr-2 text-yellow-600" />
              <span>View Activity Logs</span>
            </button>
          </div>
        </div>
        {/* Loading or Error State */}
        {loading ? (
          <div className="py-12 text-center">
            <p className="text-gray-500">Loading dashboard data...</p>
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-red-500">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Stats overview */}
            <div className="mb-8">
              <h2 className="text-lg font-medium text-gray-700 mb-4">Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-blue-100 text-blue-700">
                      <BookIcon className="w-6 h-6" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-sm font-medium text-gray-500">Total Materials</h3>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalMaterials}</p>
                      <p className="text-sm text-green-600">+{stats.materialsAddedThisMonth} this month</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-green-100 text-green-700">
                      <UsersIcon className="w-6 h-6" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
                      <p className="text-sm text-green-600">+{stats.newUsersThisMonth} this month</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-yellow-100 text-yellow-700">
                      <CheckCircleIcon className="w-6 h-6" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-sm font-medium text-gray-500">Completed Readings</h3>
                      <p className="text-2xl font-bold text-gray-900">{stats.completedReadings}</p>
                      <p className="text-sm text-gray-600">
                        {stats.totalUsers > 0 ? Math.round(stats.completedReadings / stats.totalUsers) : 0} per user avg.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Two column layout for recent activity and material distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <h2 className="text-lg font-medium text-gray-700 mb-4">Recent Activity</h2>
                <div className="bg-white shadow rounded-lg">
                  <ul className="divide-y divide-gray-200">
                    {recentActivities.length === 0 ? (
                      <li className="px-6 py-4 text-center text-gray-500">No recent activities found.</li>
                    ) : (
                      recentActivities.map(activity => (
                        <li key={activity.id} className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{activity.user}</p>
                              <p className="text-sm text-gray-500">
                                <span className="font-medium">{activity.action}</span>
                                {activity.material && <span> - {activity.material}</span>}
                              </p>
                            </div>
                            <div className="text-xs text-gray-500">{activity.time}</div>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                  <div className="px-6 py-4 border-t border-gray-200">
                    <button
                      onClick={() => navigate('/admin/activity')}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      View all activity
                    </button>
                  </div>
                </div>
              </div>
              <div>
                <h2 className="text-lg font-medium text-gray-700 mb-4">Material Distribution</h2>
                <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-gray-500">By Type</h3>
                    <BarChart2Icon className="w-5 h-5 text-gray-400" />
                  </div>
                  <ul className="space-y-4">
                    {materialTypes.length === 0 ? (
                      <li className="text-center text-gray-500">No material types found.</li>
                    ) : (
                      materialTypes.map(item => (
                        <li key={item.type} className="flex items-center">
                          <div className="flex items-center flex-1">
                            {item.icon}
                            <span className="text-sm font-medium text-gray-900">{item.type}</span>
                          </div>
                          <div className="ml-4 flex items-center">
                            <div className="w-32 bg-gray-200 rounded-full h-2.5">
                              <div
                                className="bg-blue-600 h-2.5 rounded-full"
                                style={{ width: `${stats.totalMaterials > 0 ? (item.count / stats.totalMaterials * 100) : 0}%` }}
                              ></div>
                            </div>
                            <span className="ml-3 text-sm font-medium text-gray-700">{item.count}</span>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => navigate('/admin/materials')}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      View all materials
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;