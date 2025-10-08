import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { UserIcon } from 'lucide-react';

const UserView = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`/api/adminUser.php?id=${id}`);
        const text = await response.text();
        console.log('UserView raw response:', text);
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          throw new Error(`Invalid JSON response: ${text.slice(0, 100)}`);
        }
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        if (data.error) {
          setError(data.error);
        } else {
          setUser(data);
        }
      } catch (err) {
        setError(`Error: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  if (loading) {
    return <div className="p-6">Loading user...</div>;
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (!user) {
    return <div className="p-6">User not found</div>;
  }

  return (
    <div className="p-6">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center mb-4">
          {user.avatar ? (
            <img className="h-16 w-16 rounded-full" src={`http://localhost/elibrary_api/${user.avatar}`} alt="" />
          ) : (
            <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
              <UserIcon className="h-8 w-8 text-gray-500" />
            </div>
          )}
          <div className="ml-4">
            <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
            <p className="text-gray-600">{user.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-gray-600">
              <span className="font-medium">Role:</span> {user.role}
            </p>
            <p className="text-gray-600">
              <span className="font-medium">Status:</span> {user.status}
            </p>
            <p className="text-gray-600">
              <span className="font-medium">Sign Up Date:</span> {user.signUpDate}
            </p>
          </div>
          <div>
            <p className="text-gray-600">
              <span className="font-medium">Last Active:</span> {user.lastActive}
            </p>
            <p className="text-gray-600">
              <span className="font-medium">Completed Materials:</span> {user.completedMaterials}
            </p>
            <p className="text-gray-600">
              <span className="font-medium">In Progress Materials:</span> {user.inProgressMaterials}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserView;