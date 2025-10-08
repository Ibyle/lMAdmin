import React, { useState, useEffect } from 'react';
import { SearchIcon, FilterIcon, CalendarIcon, ClockIcon, BookOpenIcon, UserIcon, CheckCircleIcon, XIcon, DownloadIcon } from 'lucide-react';

const AdminActivityLogs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalLogs, setTotalLogs] = useState(0);

  const filterOptions = ['All', 'Login', 'Logout', 'Started Reading', 'Completed'];
  const pageSizeOptions = [10, 25, 50, 100];

  const fetchActivityLogs = async () => {
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: pageSize.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(selectedFilter !== 'All' && { action: selectedFilter }),
        ...(dateRange.start && { startDate: dateRange.start }),
        ...(dateRange.end && { endDate: dateRange.end }),
      });

      const apiUrl = `http://localhost/elibrary_api/activity_logs.php?${queryParams}`;
      console.log('Fetching activity logs from:', apiUrl);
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

      if (data.logs && Array.isArray(data.logs) && typeof data.total === 'number') {
        setActivityLogs(data.logs);
        setTotalLogs(data.total);
      } else {
        setError(data.error || 'Invalid response format from server');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      if (err.name === 'AbortError') {
        setError('Request timed out. Please try again later.');
      } else if (err.name === 'TypeError' && err.message.includes('Failed to fetch')) {
        setError(
          'Unable to connect to the server. Please ensure XAMPP is running on port 80 and activityLogs.php exists in C:/xampp/htdocs/elibrary_api.'
        );
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  // Polling for real-time updates (every 10 seconds)
  useEffect(() => {
    fetchActivityLogs();
    const intervalId = setInterval(fetchActivityLogs, 10000); // Poll every 10 seconds
    return () => clearInterval(intervalId); // Cleanup on unmount
  }, [currentPage, pageSize, searchTerm, selectedFilter, dateRange]);

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const handleExportLogs = async () => {
    try {
      const queryParams = new URLSearchParams({
        ...(searchTerm && { search: searchTerm }),
        ...(selectedFilter !== 'All' && { action: selectedFilter }),
        ...(dateRange.start && { startDate: dateRange.start }),
        ...(dateRange.end && { endDate: dateRange.end }),
      });
      const response = await fetch(`http://localhost/elibrary_api/activity_logs.php?${queryParams}&export=true`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      if (data.logs && Array.isArray(data.logs)) {
        const csv = [
          'ID,User ID,User Name,Action,Material ID,Material Title,Details,Timestamp',
          ...data.logs.map(log =>
            `${log.id},${log.userId},"${log.userName.replace(/"/g, '""')}","${log.action}",${log.materialId || ''},"${(log.materialTitle || '').replace(/"/g, '""')}","${(log.details || '').replace(/"/g, '""')}","${formatTimestamp(log.timestamp)}"`
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'activity_logs.csv';
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        alert('No logs available to export.');
      }
    } catch (err) {
      console.error('Export error:', err);
      alert('Failed to export logs.');
    }
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'Login':
        return <UserIcon className="w-5 h-5 text-green-500" />;
      case 'Logout':
        return <UserIcon className="w-5 h-5 text-red-500" />;
      case 'Started Reading':
        return <BookOpenIcon className="w-5 h-5 text-blue-500" />;
      case 'Completed':
        return <CheckCircleIcon className="w-5 h-5 text-purple-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const totalPages = Math.ceil(totalLogs / pageSize);
  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalLogs);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold text-gray-900">Activity Logs</h1>
            <button
              onClick={handleExportLogs}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <DownloadIcon className="w-4 h-4 mr-2" />
              Export Logs
            </button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col space-y-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="relative w-full md:w-96">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by user or material..."
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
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
                  onClick={() => {
                    setSelectedFilter(option);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedFilter === option ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center">
              <CalendarIcon className="h-5 w-5 text-gray-500 mr-2" />
              <span className="text-sm text-gray-700 mr-2">Date Range:</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => {
                    setDateRange({ ...dateRange, start: e.target.value });
                    setCurrentPage(1);
                  }}
                  className="border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
              <span className="text-gray-500">to</span>
              <div className="relative">
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => {
                    setDateRange({ ...dateRange, end: e.target.value });
                    setCurrentPage(1);
                  }}
                  className="border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
              {(dateRange.start || dateRange.end) && (
                <button
                  onClick={() => {
                    setDateRange({ start: '', end: '' });
                    setCurrentPage(1);
                  }}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
        <div className="bg-white shadow overflow-hidden rounded-lg">
          {loading ? (
            <div className="py-12 text-center">
              <p className="text-gray-500">Loading activity logs...</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-red-500">{error}</p>
              <button
                onClick={fetchActivityLogs}
                className="mt-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Retry
              </button>
            </div>
          ) : activityLogs.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500">No activity logs found matching your criteria.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedFilter('All');
                  setDateRange({ start: '', end: '' });
                  setCurrentPage(1);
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
                      Timestamp
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Material
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {activityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatTimestamp(log.timestamp)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-gray-900">{log.userName}</div>
                          <div className="ml-2 text-xs text-gray-500">{log.userId}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getActionIcon(log.action)}
                          <span className="ml-2 text-sm text-gray-900">{log.action}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{log.materialTitle || '-'}</div>
                        {log.materialId && <div className="text-xs text-gray-500">{log.materialId}</div>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{log.details}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {!loading && !error && totalLogs > 0 && (
          <div className="mt-6 flex flex-col sm:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 sm:mb-0">
              <span className="text-sm text-gray-700">Show</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded-md py-1 px-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <span className="text-sm text-gray-700">per page</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700">
                Showing {startIndex} to {endIndex} of {totalLogs} logs
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminActivityLogs;