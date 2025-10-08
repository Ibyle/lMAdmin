import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, UploadIcon, XIcon, FileTextIcon, VideoIcon, FileIcon, SlidersIcon } from 'lucide-react';

const AdminAddMaterial = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    facilitator: '',
    type: 'PDF',
    file: null,
    thumbnail: null
  });
  const [thumbnailPreview, setThumbnailPreview] = useState('');
  const [fileUploaded, setFileUploaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const materialTypes = [
    { value: 'PDF', label: 'PDF Document', icon: <FileTextIcon className="w-5 h-5 text-red-500" /> },
    { value: 'Word', label: 'Word Document', icon: <FileIcon className="w-5 h-5 text-blue-700" /> },
    { value: 'Video', label: 'Video', icon: <VideoIcon className="w-5 h-5 text-blue-500" /> },
    { value: 'Slides', label: 'Presentation Slides', icon: <SlidersIcon className="w-5 h-5 text-orange-500" /> }
  ];

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrorMessage('');
  };

  const handleFileChange = e => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowedTypes = {
        PDF: ['application/pdf'],
        Word: ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        Video: ['video/mp4', 'video/quicktime'],
        Slides: ['application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']
      };
      const maxSize = formData.type === 'Video' ? 500 * 1024 * 1024 : 50 * 1024 * 1024;
      if (!allowedTypes[formData.type].includes(file.type)) {
        setErrorMessage(`Invalid file type. Please upload a ${formData.type} file.`);
        return;
      }
      if (file.size > maxSize) {
        setErrorMessage(`File size exceeds ${formData.type === 'Video' ? '500MB' : '50MB'} limit.`);
        return;
      }
      setFormData({ ...formData, file });
      setFileUploaded(true);
      setErrorMessage('');
    }
  };

  const handleThumbnailChange = e => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif'];
      if (!allowedImageTypes.includes(file.type)) {
        setErrorMessage('Invalid thumbnail type. Please upload a PNG, JPG, or GIF.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage('Thumbnail size exceeds 5MB limit.');
        return;
      }
      setFormData({ ...formData, thumbnail: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setErrorMessage('');
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('facilitator', formData.facilitator);
    data.append('type', formData.type);
    if (formData.file) {
      data.append('file', formData.file);
    }
    if (formData.thumbnail) {
      data.append('thumbnail', formData.thumbnail);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
      const response = await fetch('http://localhost/elibrary_api/adminMaterial.php', {
        method: 'POST',
        body: data,
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      const result = await response.json();

      if (response.ok && result.success) {
        alert('Material added successfully!');
        navigate('/admin/materials');
      } else {
        setErrorMessage(result.error || 'Failed to add material. Please try again.');
      }
    } catch (error) {
      clearTimeout(timeoutId);
      console.error('Submission error:', {
        message: error.message,
        name: error.name,
        stack: error.stack
      });
      if (error.name === 'AbortError') {
        setErrorMessage('Request timed out. Please try again later.');
      } else if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        setErrorMessage('Unable to connect to the server. Please check your network or ensure the server is running.');
      } else if (error.name === 'SyntaxError') {
        setErrorMessage('Received an invalid response from the server. Please contact support.');
      } else {
        setErrorMessage(`An unexpected error occurred: ${error.message}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeThumbnail = () => {
    setFormData({ ...formData, thumbnail: null });
    setThumbnailPreview('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <button onClick={() => navigate('/admin/materials')} className="mr-4 text-gray-500 hover:text-gray-700">
                <ArrowLeftIcon className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Add New Material</h1>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white shadow rounded-lg p-6">
          {errorMessage && (
            <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
              {errorMessage}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter material title"
                />
              </div>
              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Description *
                </label>
                <textarea
                  name="description"
                  id="description"
                  required
                  rows={4}
                  value={formData.description}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Provide a detailed description of the material"
                />
              </div>
              {/* Material Type */}
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                  Material Type *
                </label>
                <div className="mt-1 grid grid-cols-2 gap-4">
                  {materialTypes.map(type => (
                    <div
                      key={type.value}
                      onClick={() => setFormData({ ...formData, type: type.value })}
                      className={`
                        flex items-center p-4 border rounded-lg cursor-pointer transition-colors
                        ${formData.type === type.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}
                      `}
                    >
                      <div className="mr-3">{type.icon}</div>
                      <div>
                        <p className="font-medium text-gray-900">{type.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Facilitator */}
              <div>
                <label htmlFor="facilitator" className="block text-sm font-medium text-gray-700">
                  Facilitator *
                </label>
                <input
                  type="text"
                  name="facilitator"
                  id="facilitator"
                  required
                  value={formData.facilitator}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter facilitator name"
                />
              </div>
              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Material File *
                </label>
                <div
                  className={`
                  mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md
                  ${fileUploaded ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-gray-400'}
                `}
                >
                  <div className="space-y-1 text-center">
                    <UploadIcon className={`mx-auto h-12 w-12 ${fileUploaded ? 'text-green-500' : 'text-gray-400'}`} aria-hidden="true" />
                    <div className="flex text-sm text-gray-600">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                      >
                        <span>{fileUploaded ? 'Change file' : 'Upload a file'}</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          required={!fileUploaded}
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                      <p className="pl-1">{fileUploaded ? 'File selected' : 'or drag and drop'}</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      {formData.type === 'PDF' && 'PDF up to 50MB'}
                      {formData.type === 'Word' && 'DOCX, DOC up to 50MB'}
                      {formData.type === 'Video' && 'MP4, MOV up to 500MB'}
                      {formData.type === 'Slides' && 'PPT, PPTX up to 50MB'}
                    </p>
                    {fileUploaded && <p className="text-sm text-green-600 font-medium">{formData.file?.name}</p>}
                  </div>
                </div>
              </div>
              {/* Thumbnail Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Thumbnail Image</label>
                {!thumbnailPreview ? (
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-gray-300 rounded-md hover:border-gray-400">
                    <div className="space-y-1 text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="thumbnail-upload"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                        >
                          <span>Upload a thumbnail</span>
                          <input
                            id="thumbnail-upload"
                            name="thumbnail-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleThumbnailChange}
                            className="sr-only"
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 relative">
                    <div className="relative h-48 overflow-hidden rounded-lg">
                      <img src={thumbnailPreview} alt="Thumbnail preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={removeThumbnail}
                        className="absolute top-2 right-2 p-1 rounded-full bg-white text-gray-900 shadow-sm hover:bg-gray-100"
                      >
                        <XIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/admin/materials')}
                  className="mr-3 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`
                    inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white
                    ${isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'}
                  `}
                >
                  {isSubmitting ? 'Adding Material...' : 'Add Material'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminAddMaterial;