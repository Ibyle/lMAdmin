import React, { useState, useEffect } from 'react';
import { SearchIcon, FilterIcon, LockIcon, UnlockIcon, UserIcon } from 'lucide-react';

const AdminAccessManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [selectedRole, setSelectedRole] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filterOptions = ['All', 'Locked', 'Unlocked', 'Admin', 'User', 'All Roles'];
  const roleOptions = ['Admin', 'User'];

  useEffect(() => {
    const fetchMaterials = async () => {
      setLoading(true);
      setError('');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      try {
        const response = await fetch('http://localhost/elibrary_api/materialAccess.php', {
          method: 'GET',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
        });
        const text = await response.text();
        console.log('Materials raw response:', text);
        let materialsData;
        try {
          materialsData = JSON.parse(text);
        } catch (parseError) {
          console.error('Materials JSON Parse error:', parseError);
          throw new Error(`Invalid JSON response from materialAccess.php: ${text.slice(0, 100)}`);
        }
        if (!response.ok) {
          throw new Error(`Materials HTTP error! Status: ${response.status}, Message: ${materialsData.error || text}`);
        }
        if (Array.isArray(materialsData)) {
          setMaterials(materialsData);
        } else {
          throw new Error('Invalid materials response format');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        if (err.name === 'AbortError') {
          setError('Request timed out. Please try again later.');
        } else if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
          setError('Unable to connect to the server. Please ensure XAMPP is running on port 80 and materialAccess.php exists in C:/xampp/htdocs/elibrary_api.');
        } else {
          setError(`Error: ${err.message}`);
        }
      } finally {
        clearTimeout(timeoutId);
        setLoading(false);
      }
    };
    fetchMaterials();
  }, []);

  const hasAccess = (role, material) => {
    if (!material.locked) return true;
    return material.accessRole === 'All Roles' || material.accessRole === role;
  };

  const toggleLock = async (materialId, currentStatus) => {
    if (!window.confirm(`Are you sure you want to ${currentStatus ? 'unlock' : 'lock'} material ${materialId}?`)) return;
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(`http://localhost/elibrary_api/materialAccess.php?material_id=${materialId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locked: !currentStatus }),
        signal: controller.signal,
      });
      const text = await response.text();
      console.log('Toggle lock response:', text);
      let result;
      try {
        result = JSON.parse(text);
      } catch (parseError) {
        console.error('JSON Parse error:', parseError);
        throw new Error(`Invalid JSON response: ${text.slice(0, 100)}`);
      }
      if (response.ok && result.success) {
        setMaterials(materials.map(m => m.id === materialId ? { ...m, locked: !currentStatus } : m));
        alert(`Material ${currentStatus ? 'unlocked' : 'locked'} successfully!`);
      } else {
        throw new Error(result.error || 'Failed to toggle lock status');
      }
    } catch (err) {
      console.error('Toggle lock error:', err);
      setError(`Error: ${err.message}`);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const changeAccessRole = async (materialId, newRole) => {
    if (!window.confirm(`Are you sure you want to change access role for material ${materialId} to ${newRole}?`)) return;
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(`http://localhost/elibrary_api/materialAccess.php?material_id=${materialId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessRole: newRole }),
        signal: controller.signal,
      });
      const text = await response.text();
      console.log('Change access role response:', text);
      let result;
      try {
        result = JSON.parse(text);
      } catch (parseError) {
        console.error('JSON Parse error:', parseError);
        throw new Error(`Invalid JSON response: ${text.slice(0, 100)}`);
      }
      if (response.ok && result.success) {
        setMaterials(materials.map(m => m.id === materialId ? { ...m, accessRole: newRole } : m));
        alert(`Access role changed to ${newRole} successfully!`);
      } else {
        throw new Error(result.error || 'Failed to change access role');
      }
    } catch (err) {
      console.error('Change access role error:', err);
      setError(`Error: ${err.message}`);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const filteredMaterials = materials.filter(material => {
    const matchesSearch = material.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      selectedFilter === 'All' ||
      (selectedFilter === 'Locked' && material.locked) ||
      (selectedFilter === 'Unlocked' && !material.locked) ||
      (selectedFilter === material.accessRole);
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold text-gray-900">Access Management</h1>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="py-12 text-center">
            <p className="text-gray-500">Loading data...</p>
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
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Role selection sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-4 py-5 border-b border-gray-200">
                  <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
                    <UserIcon className="h-5 w-5 mr-2 text-gray-500" />
                    Select Role
                  </h3>
                </div>
                <ul className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                  {roleOptions.map(role => (
                    <li
                      key={role}
                      className={`px-4 py-3 hover:bg-gray-50 cursor-pointer ${selectedRole === role ? 'bg-blue-50' : ''}`}
                      onClick={() => setSelectedRole(role)}
                    >
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <UserIcon className="h-5 w-5 text-gray-500" />
                        </div>
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900">{role}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {/* Materials access management */}
            <div className="lg:col-span-3">
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">Material Access Control</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {selectedRole ? `Manage access for ${selectedRole} role` : 'Select a role to manage access permissions'}
                  </p>
                </div>
                <div className="px-4 py-3 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                  <div className="relative w-full sm:w-64">
                    <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      placeholder="Search materials..."
                      className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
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
                  <div className="flex items-center space-x-2 overflow-x-auto pb-2 sm:pb-0">
                    <FilterIcon className="h-5 w-5 text-gray-500" />
                    <span className="text-sm text-gray-700">Filter:</span>
                    {filterOptions.map(option => (
                      <button
                        key={option}
                        onClick={() => setSelectedFilter(option)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                          selectedFilter === option ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Material
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Access Role
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        {selectedRole && (
                          <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Role Access
                          </th>
                        )}
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredMaterials.map(material => (
                        <tr key={material.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">{material.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{material.type}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <select
                              className="text-sm text-gray-900 border border-gray-300 rounded-md py-1 px-2"
                              value={material.accessRole}
                              onChange={e => changeAccessRole(material.id, e.target.value)}
                            >
                              <option value="All Roles">All Roles</option>
                              <option value="Admin">Admin</option>
                              <option value="User">User</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                material.locked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                              }`}
                            >
                              {material.locked ? 'Locked' : 'Unlocked'}
                            </span>
                          </td>
                          {selectedRole && (
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              <span
                                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  hasAccess(selectedRole, material) ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {hasAccess(selectedRole, material) ? 'Has Access' : 'No Access'}
                              </span>
                            </td>
                          )}
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => toggleLock(material.id, material.locked)}
                                className={`${material.locked ? 'text-green-600 hover:text-green-900' : 'text-red-600 hover:text-red-900'}`}
                                title={`${material.locked ? 'Unlock' : 'Lock'} material`}
                              >
                                {material.locked ? <UnlockIcon className="w-5 h-5" /> : <LockIcon className="w-5 h-5" />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredMaterials.length === 0 && (
                  <div className="py-12 text-center">
                    <p className="text-gray-500">No materials found matching your criteria.</p>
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
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAccessManagement;