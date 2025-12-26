'use client';

import { useState, useCallback, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '@/config/config.js';
import { useTranslations } from 'next-intl';

interface BikeImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
  required?: boolean;
}

export default function BikeImageUploader({ 
  images, 
  onChange, 
  maxImages = 5,
  required = false 
}: BikeImageUploaderProps) {
  const t = useTranslations('imageUploader');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images]);

  const handleFiles = async (files: File[]) => {
    setError('');
    
    // Filter image files only
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      setError('Please select image files only');
      return;
    }

    // Check if adding these files would exceed max limit
    if (images.length + imageFiles.length > maxImages) {
      setError(maxImages === 1 ? t('onlyOneAllowed') : t('maxImagesAllowed', {maxImages: maxImages.toString()}));
      return;
    }

    // Upload each file
    for (const file of imageFiles) {
      await uploadImage(file);
    }
  };

  const uploadImage = async (file: File) => {
    try {
      setUploading(true);
      setError('');

      // Create unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const filename = `bikes/${timestamp}_${randomString}_${file.name}`;
      
      // Create storage reference
      const storageRef = ref(storage, filename);
      
      // Upload file
      const uploadTask = uploadBytesResumable(storageRef, file);
      
      // Monitor upload progress
      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          console.error('Upload error:', error);
          setError(t('uploadFailed'));
          setUploading(false);
        },
        async () => {
          // Upload completed, get download URL
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          // Add to images array
          onChange([...images, downloadURL]);
          
          setUploading(false);
          setUploadProgress(0);
          
          // Clear file input
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }
      );
    } catch (error) {
      console.error('Upload error:', error);
      setError(t('uploadFailedGeneric'));
      setUploading(false);
    }
  };

  const removeImage = async (index: number, imageUrl: string) => {
    try {
      // Remove from Firebase Storage
      // Extract filename from URL
      const urlParts = imageUrl.split('/');
      const filename = urlParts[urlParts.length - 1].split('?')[0];
      const decodedFilename = decodeURIComponent(filename);
      
      try {
        const imageRef = ref(storage, decodedFilename);
        await deleteObject(imageRef);
      } catch (deleteError) {
        console.error('Error deleting from storage:', deleteError);
        // Continue anyway - user can still remove from form
      }

      // Remove from state
      const newImages = images.filter((_, i) => i !== index);
      onChange(newImages);
    } catch (error) {
      console.error('Error removing image:', error);
      setError('Failed to remove image');
    }
  };

  const canAddMore = images.length < maxImages;

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {canAddMore && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
            ${isDragging 
              ? 'border-ocean bg-ocean/10' 
              : 'border-border hover:border-ocean hover:bg-surface'
            }
            ${error ? 'border-red-500' : ''}
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            required={required && images.length === 0}
          />
          
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-12 h-12 text-ocean animate-spin" />
              <p className="text-sm text-muted">{t('uploading')} {Math.round(uploadProgress)}%</p>
              <div className="w-full max-w-xs h-2 bg-surface rounded-full overflow-hidden">
                <div 
                  className="h-full bg-ocean transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center">
                <Upload className="w-8 h-8 text-ocean" />
              </div>
              <div>
                <p className="text-text font-medium">
                  {maxImages === 1 ? t('dropSingle') : t('dropMultiple')}
                </p>
                <p className="text-sm text-muted mt-1">
                  {required && images.length === 0 && (
                    <span className="text-red-500">{t('required')} - </span>
                  )}
                  {t('fileTypes')} {maxImages > 1 && `(${images.length}/${maxImages})`}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted">
                <ImageIcon size={16} />
                <span>{t('dragDrop')}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Image Preview */}
      {images.length > 0 && (
        <div>
          {maxImages > 1 && (
            <p className="text-sm font-medium text-text mb-3">
              {t('uploadedImages', {current: images.length.toString(), max: maxImages.toString()})}
            </p>
          )}
          <div className={maxImages === 1 ? "max-w-md mx-auto" : "grid grid-cols-2 md:grid-cols-3 gap-4"}>
            {images.map((imageUrl, index) => (
              <div 
                key={index}
                className="relative group aspect-square bg-surface border border-border rounded-lg overflow-hidden"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                  src={imageUrl}
                  alt={`Bike image ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                
                {/* Main Image Badge - only show if multiple images allowed */}
                {maxImages > 1 && index === 0 && (
                  <div className="absolute top-2 left-2 px-2 py-1 bg-ocean text-white text-xs font-semibold rounded">
                    Main Image
                  </div>
                )}
                
                {/* Remove Button */}
                <button
                  type="button"
                  onClick={() => removeImage(index, imageUrl)}
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  title="Remove image"
                >
                  <X size={16} />
                </button>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-white text-sm font-medium">
                    Click X to remove
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          {maxImages > 1 && (
            <p className="text-xs text-muted mt-2">
              💡 Tip: First image will be the main display image
            </p>
          )}
        </div>
      )}
    </div>
  );
}
