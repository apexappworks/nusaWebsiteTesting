'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Bike as BikeIcon } from 'lucide-react';

interface BikeGalleryProps {
  images: string[];
  title: string;
}

export default function BikeGallery({ images, title }: BikeGalleryProps) {
  // Ensure images is always an array
  const safeImages = Array.isArray(images) ? images : [];
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const mainImageRef = useRef<HTMLDivElement>(null);

  const minSwipeDistance = 50;

  const nextImage = useCallback(() => {
    setSelectedImageIndex((prev) => (prev + 1) % safeImages.length);
  }, [safeImages.length]);

  const prevImage = useCallback(() => {
    setSelectedImageIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
  }, [safeImages.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevImage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextImage();
      }
    };

    if (mainImageRef.current) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [safeImages.length, nextImage, prevImage]);

  // Touch swipe handling
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextImage();
    } else if (isRightSwipe) {
      prevImage();
    }
  };

  // Show fallback if no images
  if (!safeImages || safeImages.length === 0) {
    return (
      <div className="relative mb-4 h-96 w-full overflow-hidden rounded-xl bg-gradient-to-br from-ocean/20 to-turquoise/20 border-2 border-dashed border-border flex flex-col items-center justify-center">
        <BikeIcon className="w-32 h-32 text-muted opacity-30 mb-4" strokeWidth={1.5} />
        <p className="text-muted text-lg font-medium">No Images Available</p>
        <p className="text-muted text-sm mt-2">This bike doesn&apos;t have any photos yet</p>
      </div>
    );
  }

  return (
    <div>
      {/* Main Image */}
      <div 
        ref={mainImageRef}
        className="relative mb-4 h-96 w-full overflow-hidden rounded-xl bg-surface"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        role="region"
        aria-label="Bike image gallery"
        aria-live="polite"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safeImages[selectedImageIndex]}
          alt={`${title} - Image ${selectedImageIndex + 1} of ${safeImages.length}`}
          className="absolute inset-0 w-full h-full object-cover"
          loading={selectedImageIndex === 0 ? 'eager' : 'lazy'}
        />
        {safeImages.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-card/90 backdrop-blur-sm p-2 shadow-lg hover:bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-6 w-6 text-text" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-card/90 backdrop-blur-sm p-2 shadow-lg hover:bg-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
              aria-label="Next image"
            >
              <ChevronRight className="h-6 w-6 text-text" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-card/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm text-text">
              {selectedImageIndex + 1} / {safeImages.length}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail Grid */}
      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="tablist" aria-label="Image thumbnails">
          {safeImages.map((src, i) => (
            <button
              key={i}
              onClick={() => setSelectedImageIndex(i)}
              role="tab"
              aria-selected={i === selectedImageIndex}
              aria-label={`View image ${i + 1}`}
              className={`relative h-20 w-full overflow-hidden rounded-lg border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
                i === selectedImageIndex
                  ? 'border-ocean ring-2 ring-ocean'
                  : 'border-border hover:border-ocean/50'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Thumbnail ${i + 1}`}
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
