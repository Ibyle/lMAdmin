import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon, SearchIcon, FilterIcon, TrashIcon, PencilIcon, EyeIcon, FileTextIcon, VideoIcon, FileIcon, SlidersIcon, XIcon } from 'lucide-react';

const AdminMaterialsManagement = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const filterOptions = ['All', 'PDF', 'Word', 'Video', 'Slides'];

  useEffect(() => {
    const fetchMaterials = async () => {
      setLoading(true);
      setError('');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      try {
        console.log('Fetching materials from: http://localhost/elibrary_api/adminMaterial.php');
        const response = await fetch('http://localhost/elibrary_api/adminMaterial.php', {
          method: 'GET',
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        const text = await response.text();
        console.log('Raw response:', text);
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error('JSON Parse error:', parseError);
          throw new Error(`Invalid JSON response: ${text.slice(0, 100)}`);
        }
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        console.log('Parsed data:', data);
        if (Array.isArray(data)) {
          setMaterials(data);
        } else {
          setError(data.error || 'Invalid response format from server');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        if (err.name === 'AbortError') {
          setError('Request timed out. Please try again later.');
        } else if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
          setError('Unable to connect to the server. Please check your network or ensure the server is running.');
        } else {
          setError(`Error: ${err.message}`);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchMaterials();
  }, []);

  const handleDeleteMaterial = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) {
      return;
    }
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(`http://localhost/elibrary_api/adminMaterial.php?id=${id}`, {
        method: 'DELETE',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const text = await response.text();
      console.log('Delete raw response:', text);
      let result;
      try {
        result = JSON.parse(text);
      } catch (parseError) {
        console.error('Delete JSON Parse error:', parseError);
        throw new Error(`Invalid JSON response: ${text.slice(0, 100)}`);
      }
      if (response.ok && result.success) {
        setMaterials(materials.filter((material) => material.id !== id));
        alert('Material deleted successfully!');
      } else {
        setError(result.error || 'Failed to delete material.');
      }
    } catch (err) {
      console.error('Delete error:', err);
      if (err.name === 'AbortError') {
        setError('Request timed out. Please try again later.');
      } else if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        setError('Unable to connect to the server. Please check your network or ensure the server is running.');
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEditMaterial = (id) => {
    navigate(`/admin/materials/edit/${id}`);
  };

  const handleViewMaterial = (id) => {
    navigate(`/material/${id}`);
  };

  const getMaterialIcon = (type) => {
    switch (type) {
      case 'PDF':
        return <FileTextIcon className="w-5 h-5 text-red-500" />;
      case 'Video':
        return <VideoIcon className="w-5 h-5 text-blue-500" />;
      case 'Word':
        return <FileIcon className="w-5 h-5 text-blue-700" />;
      case 'Slides':
        return <SlidersIcon className="w-5 h-5 text-orange-500" />;
      default:
        return <FileIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const filteredMaterials = materials.filter((material) => {
    const matchesSearch =
      material.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.facilitator?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === 'All' || material.type === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold text-gray-900">Materials Management</h1>
            <div>
              <button
                onClick={() => navigate('/admin/materials/add')}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusIcon className="w-4 h-4 mr-2" />
                Add New Material
              </button>
            </div>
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
              placeholder="Search materials..."
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                className={`px-3 py-1 rounded-full text-sm font-medium ${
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
              <p className="text-gray-500">Loading materials...</p>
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
                        Facilitator
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date Added
                      </th>
                      <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredMaterials.map((material) => (
                      <tr key={material.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0">
                              <img
                                className="h-10 w-10 rounded-md object-cover"
                                src={material.thumbnail || 'https://via.placeholder.com/40'}
                                alt=""
                              />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{material.title}</div>
                              <div className="text-sm text-gray-500 truncate max-w-xs">{material.description}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getMaterialIcon(material.type)}
                            <span className="ml-2 text-sm text-gray-900">{material.type}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{material.facilitator}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{material.dateAdded}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleViewMaterial(material.id)}
                              className="text-blue-600 hover:text-blue-900"
                              title="View material"
                            >
                              <EyeIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleEditMaterial(material.id)}
                              className="text-yellow-600 hover:text-yellow-900"
                              title="Edit material"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDeleteMaterial(material.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Delete material"
                            >
                              <TrashIcon className="w-5 h-5" />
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
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminMaterialsManagement;