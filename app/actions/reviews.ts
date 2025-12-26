'use server';

import { collection, addDoc, doc, getDoc, updateDoc, arrayUnion, Timestamp, increment } from 'firebase/firestore';
import { db } from '@/config/config.js';

export interface ReviewData {
  bikeId: string;
  bookingId: string;
  userId: string;
  userName: string;
  rating: number;
  review: string;
  createdAt: number;
}

export async function submitReview(data: {
  bikeId: string;
  bookingId: string;
  userId: string;
  userName: string;
  rating: number;
  review: string;
}) {
  try {
    console.log('[submitReview] Submitting review:', data);

    // Create review document
    const reviewData: ReviewData = {
      bikeId: data.bikeId,
      bookingId: data.bookingId,
      userId: data.userId,
      userName: data.userName,
      rating: data.rating,
      review: data.review,
      createdAt: Date.now(),
    };

    // Add review to reviews collection
    const reviewsRef = collection(db, 'reviews');
    const reviewDoc = await addDoc(reviewsRef, reviewData);

    console.log('[submitReview] Review created:', reviewDoc.id);

    // Update bike with new review statistics
    const bikeRef = doc(db, 'bikes', data.bikeId);
    const bikeDoc = await getDoc(bikeRef);

    if (bikeDoc.exists()) {
      const bikeData = bikeDoc.data();
      const currentRating = bikeData.rating || 0;
      const currentReviewsCount = bikeData.reviewsCount || 0;

      // Calculate new average rating
      const newReviewsCount = currentReviewsCount + 1;
      const newRating = ((currentRating * currentReviewsCount) + data.rating) / newReviewsCount;

      await updateDoc(bikeRef, {
        rating: parseFloat(newRating.toFixed(1)),
        reviewsCount: newReviewsCount,
        updatedAt: Timestamp.now(),
      });

      console.log('[submitReview] Bike rating updated:', {
        oldRating: currentRating,
        newRating: newRating.toFixed(1),
        reviewsCount: newReviewsCount,
      });
    }

    // Mark booking as reviewed
    const bookingRef = doc(db, 'bookings', data.bookingId);
    await updateDoc(bookingRef, {
      reviewed: true,
      reviewId: reviewDoc.id,
      updatedAt: Timestamp.now(),
    });

    console.log('[submitReview] Booking marked as reviewed');

    return { success: true, reviewId: reviewDoc.id };
  } catch (error) {
    console.error('[submitReview] Error:', error);
    return { success: false, error: 'Failed to submit review' };
  }
}

export async function getBikeReviews(bikeId: string) {
  try {
    const reviewsRef = collection(db, 'reviews');
    const { query, where, getDocs, orderBy } = await import('firebase/firestore');
    
    const q = query(
      reviewsRef,
      where('bikeId', '==', bikeId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    const reviews = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as (ReviewData & { id: string })[];

    return { success: true, reviews };
  } catch (error) {
    console.error('[getBikeReviews] Error:', error);
    return { success: false, error: 'Failed to fetch reviews', reviews: [] };
  }
}
