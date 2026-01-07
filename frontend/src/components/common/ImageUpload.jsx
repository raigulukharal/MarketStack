import React, { useState, useCallback } from 'react';
import { FiUpload, FiX, FiImage } from 'react-icons/fi';

const ImageUpload = ({
  images = [],
  onImagesChange,
  maxImages = 10,
  maxSize = 5, // MB
  accept = 'image/*',
  multiple = true,
  label = 'Upload Images',
  helperText = 'Upload product images. Max 10 images, 5MB each.',
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState([]);

  const validateImage = (file) => {
    const errors = [];
    
    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      errors.push(`File ${file.name} exceeds ${maxSize}MB limit`);
    }
    
    // Check file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      errors.push(`File ${file.name} must be an image (JPEG, PNG, WebP, GIF)`);
    }
    
    return errors;
  };

  const handleFiles = useCallback((files) => {
    const newErrors = [];
    const newImages = [];
    
    Array.from(files).forEach((file) => {
      const fileErrors = validateImage(file);
      if (fileErrors.length === 0) {
        newImages.push(file);
      } else {
        newErrors.push(...fileErrors);
      }
    });
    
    // Check total images limit
    if (images.length + newImages.length > maxImages) {
      newErrors.push(`Maximum ${maxImages} images allowed`);
    }
    
    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }
    
    if (newImages.length > 0) {
      onImagesChange([...images, ...newImages]);
      setErrors([]);
    }
  }, [images, maxImages, onImagesChange]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleChange = useCallback((e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
      e.target.value = ''; // Reset input
    }
  }, [handleFiles]);

  const removeImage = useCallback((index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onImagesChange(newImages);
  }, [images, onImagesChange]);

  const setPrimaryImage = useCallback((index) => {
    const newImages = [...images];
    // If it's a File object, we can't mark it as primary until it's uploaded
    // This will be handled after upload
    onImagesChange(newImages);
  }, [images, onImagesChange]);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
        <p className="text-sm text-gray-500 mb-3">{helperText}</p>
      </div>

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="image-upload"
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          disabled={images.length >= maxImages}
        />
        
        <div className="space-y-4">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <FiUpload className="w-6 h-6 text-gray-400" />
          </div>
          
          <div>
            <p className="text-sm text-gray-600 mb-2">
              {images.length >= maxImages ? (
                <span className="text-red-600">Maximum images reached</span>
              ) : (
                <>
                  <span className="font-medium text-primary-600">
                    Click to upload
                  </span>{' '}
                  or drag and drop
                </>
              )}
            </p>
            <p className="text-xs text-gray-500">
              PNG, JPG, GIF, WebP up to {maxSize}MB
            </p>
          </div>
          
          <label
            htmlFor="image-upload"
            className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-medium ${
              images.length >= maxImages
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-primary-50 text-primary-700 hover:bg-primary-100 cursor-pointer'
            }`}
          >
            <FiUpload className="w-4 h-4 mr-2" />
            Choose Files
          </label>
          
          <p className="text-xs text-gray-500">
            {images.length} of {maxImages} images uploaded
          </p>
        </div>
      </div>

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {images.map((image, index) => (
              <div
                key={index}
                className="relative group rounded-lg overflow-hidden border border-gray-200"
              >
                {/* Image Preview */}
                <div className="aspect-square bg-gray-100">
                  {image instanceof File ? (
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : image.url ? (
                    <img
                      src={image.url}
                      alt={image.altText || `Image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiImage className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Overlay Actions */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                      title="Remove image"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Primary Badge */}
                {image.isPrimary && (
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-1 text-xs font-medium bg-primary-600 text-white rounded">
                      Primary
                    </span>
                  </div>
                )}

                {/* Image Info */}
                <div className="p-2 bg-white">
                  <p className="text-xs text-gray-600 truncate">
                    {image instanceof File ? image.name : 'Uploaded image'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {image instanceof File
                      ? `${(image.size / 1024 / 1024).toFixed(2)} MB`
                      : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Image Instructions */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Tip:</span> First image will be set as primary. 
              You can drag images to reorder them after upload.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;