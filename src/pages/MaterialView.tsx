import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const MaterialView = () => {
  const { id } = useParams();
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMaterial = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`/elibrary_api/adminMaterial.php?id=${id}`);
        const text = await response.text();
        console.log('MaterialView raw response:', text);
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
          setMaterial(data);
        }
      } catch (err) {
        setError(`Error: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterial();
  }, [id]);

  if (loading) {
    return <div className="p-6">Loading material...</div>;
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (!material) {
    return <div className="p-6">Material not found</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900">{material.title}</h1>
      <p className="text-gray-600 mt-2">{material.description}</p>
      <p className="text-gray-600 mt-2">Facilitator: {material.facilitator}</p>
      <p className="text-gray-600 mt-2">Type: {material.type}</p>
      <p className="text-gray-600 mt-2">Date Added: {material.dateAdded}</p>
      {material.file_path && (
        <a
          href={`http://localhost/elibrary_api/${material.file_path}`}
          className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Download Material
        </a>
      )}
      {material.thumbnail && (
        <img
          src={`http://localhost/elibrary_api/${material.thumbnail}`}
          alt={material.title}
          className="mt-4 h-40 w-40 object-cover rounded-md"
        />
      )}
    </div>
  );
};

export default MaterialView;