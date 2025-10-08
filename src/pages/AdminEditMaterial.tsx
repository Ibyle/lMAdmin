import React from 'react';
import { useParams } from 'react-router-dom';

const AdminEditMaterial = () => {
  const { id } = useParams();
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900">Edit Material ID: {id}</h1>
      <p className="text-gray-600">This is a placeholder for editing material with ID {id}.</p>
    </div>
  );
};

export default AdminEditMaterial;