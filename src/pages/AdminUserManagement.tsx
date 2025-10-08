import React, { useState, useEffect } from 'react';
import { SearchIcon, FilterIcon, EyeIcon, LockIcon, UnlockIcon, XIcon, UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminUserManagement = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filterOptions = ['All', 'Active', 'Inactive', 'Admin', 'User'];

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError('');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      try {
        const apiUrl = 'http://localhost/elibrary_api/adminUser.php';
        console.log('Fetching users from:', apiUrl);
        const response = await fetch(apiUrl, {
          method: 'GET',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
        });
        const text = await response.text();
        console.log('Raw response:', text);
        console.log('Response status:', response.status, 'Headers:', [...response.headers.entries()]);
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error('JSON Parse error:', parseError);
          throw new Error(`Invalid JSON response: ${text.slice(0, 100)}`);
        }

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}, Message: ${data.error || text}`);
        }

        if (Array.isArray(data)) {
          setUsers(data);
        } else {
          setError(data.error || 'Invalid response format from server');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        if (err.name === 'AbortError') {
          setError('Request timed out. Please try again later.');
        } else if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
          setError('Unable to connect to the server. Please ensure XAMPP is running on port 80 and adminUser.php exists in C:/xampp/htdocs/elibrary_api.');
        } else {
          setError(`Error: ${err.message}`);
        }
      } finally {
        clearTimeout(timeoutId);
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleViewUser = (id) => {
    navigate(`/admin/users/${id}`);
  };

  const handleToggleStatus = async (id, currentStatus) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus === 'Active' ? 'deactivate' : 'activate'} this user?`)) {
      return;
    }
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const apiUrl = `http://localhost/elibrary_api/adminUser.php?id=${id}`;
      console.log('Toggling status at:', apiUrl);
      const response = await fetch(apiUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: currentStatus === 'Active' ? 'Inactive' : 'Active' }),
        signal: controller.signal,
      });
      const text = await response.text();
      console.log('Toggle status response:', text);
      let result;
      try {
        result = JSON.parse(text);
      } catch (parseError) {
        console.error('JSON Parse error:', parseError);
        throw new Error(`Invalid JSON response: ${text.slice(0, 100)}`);
      }

      if (response.ok && result.success) {
        setUsers(users.map((user) => (user.id === id ? { ...user, status: currentStatus === 'Active' ? 'Inactive' : 'Active' } : user)));
        alert(`User ${currentStatus === 'Active' ? 'deactivated' : 'activated'} successfully!`);
      } else {
        setError(result.error || 'Failed to update user status.');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      if (err.name === 'AbortError') {
        setError('Request timed out. Please try again later.');
      } else if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        setError('Unable to connect to the server. Please ensure XAMPP is running on port 80.');
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      (user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      (user.email?.toLowerCase().includes(searchTerm.toLowerCase()) || false);
    const matchesFilter = selectedFilter === 'All' || user.status === selectedFilter || user.role === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
          <div className="relative w-full md:w-96">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users..."
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <XIcon className="h-5 w-5" />
              </button>
            )}
          </div>
          <div className="flex items-center space-x-2 overflow-x-auto pb-2 md:pb-0">
            <FilterIcon className="h-5 w-5 text-gray-500" />
            <span className="text-sm text-gray-700">Filter:</span>
            {filterOptions.map((option) => (
              <button
                key={option}
                onClick={() => setSelectedFilter(option)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedFilter === option ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-white shadow overflow-hidden rounded-lg">
          {loading ? (
            <div className="py-12 text-center">
              <p className="text-gray-500">Loading users...</p>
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
          ) : filteredUsers.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500">No users found matching your criteria.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedFilter('All');
                }}
                className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sign Up Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Active
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Progress
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {user.avatar ? (
                            <img className="h-10 w-10 rounded-full" src={`/elibrary_api/${user.avatar}`} alt="" />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                              <UserIcon className="h-6 w-6 text-gray-500" />
                            </div>
                          )}
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.role}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{new Date(user.sign_up_date).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.last_active ? new Date(user.last_active).toLocaleString() : '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.completed_materials} completed</div>
                        <div className="text-sm text-gray-500">{user.in_progress_materials} in progress</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleViewUser(user.id)}
                            className="text-blue-600 hover:text-blue-900"
                            title="View user details"
                          >
                            <EyeIcon className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(user.id, user.status)}
                            className={`${user.status === 'Active' ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                            title={`${user.status === 'Active' ? 'Deactivate' : 'Activate'} user`}
                          >
                            {user.status === 'Active' ? <LockIcon className="w-5 h-5" /> : <UnlockIcon className="w-5 h-5" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUserManagement;