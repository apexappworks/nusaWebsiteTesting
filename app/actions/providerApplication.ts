'use server';

import { db } from '@/config/config';
import { collection, doc, addDoc, updateDoc, getDoc, getDocs, query, where, Timestamp, orderBy } from 'firebase/firestore';

// ============================================
// TYPES
// ============================================

export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'under_review';

export interface ProviderApplicationData {
  // Personal Info
  applicantUserId: string;
  applicantEmail: string;
  applicantName: string;
  
  // Business Info
  businessName: string;
  businessAddress: string;
  city: string;
  phoneNumber: string;
  taxId?: string;
  
  // Banking (for future payouts)
  bankAccountHolder?: string;
  bankName?: string;
  bankAccountNumber?: string;
  
  // Additional Info
  bio: string;
  yearsOfExperience?: number;
  numberOfBikes?: number;
  
  // Status
  status: ApplicationStatus;
  submittedAt: any;
  reviewedAt?: any;
  reviewedBy?: string;
  rejectionReason?: string;
  
  // Terms
  acceptedTerms: boolean;
}

export interface SubmitApplicationInput {
  businessName: string;
  businessAddress: string;
  city: string;
  phoneNumber: string;
  taxId?: string;
  bio: string;
  yearsOfExperience?: number;
  numberOfBikes?: number;
  acceptedTerms: boolean;
}

export interface ReviewApplicationInput {
  applicationId: string;
  action: 'approve' | 'reject';
  reason?: string;
}

// ============================================
// APPLICATION SUBMISSION
// ============================================

/**
 * Submit a provider application
 */
export async function submitProviderApplication(input: SubmitApplicationInput, userId: string, userEmail: string, userName: string) {
  try {
    if (!db) {
      return { success: false, error: 'Firestore not initialized' };
    }

    // Validate required fields
    if (!input.businessName || !input.businessAddress || !input.city || !input.phoneNumber) {
      return { success: false, error: 'Missing required fields' };
    }

    if (!input.acceptedTerms) {
      return { success: false, error: 'You must accept the terms and conditions' };
    }

    // Check if user already has a pending or approved application
    const existingAppsQuery = query(
      collection(db, 'provider_applications'),
      where('applicantUserId', '==', userId),
      where('status', 'in', ['pending', 'approved', 'under_review'])
    );

    const existingApps = await getDocs(existingAppsQuery);
    
    if (!existingApps.empty) {
      const existingStatus = existingApps.docs[0].data().status;
      if (existingStatus === 'approved') {
        return { success: false, error: 'You are already a provider' };
      }
      return { success: false, error: 'You already have a pending application' };
    }

    // Create application document
    const applicationData: ProviderApplicationData = {
      applicantUserId: userId,
      applicantEmail: userEmail,
      applicantName: userName,
      businessName: input.businessName,
      businessAddress: input.businessAddress,
      city: input.city,
      phoneNumber: input.phoneNumber,
      taxId: input.taxId,
      bio: input.bio,
      yearsOfExperience: input.yearsOfExperience,
      numberOfBikes: input.numberOfBikes,
      status: 'pending',
      submittedAt: Timestamp.now(),
      acceptedTerms: input.acceptedTerms,
    };

    const docRef = await addDoc(collection(db, 'provider_applications'), applicationData);

    // TODO: Send email notification to admins
    console.log('[submitProviderApplication] Application submitted:', docRef.id);

    return { 
      success: true, 
      applicationId: docRef.id,
      message: 'Application submitted successfully! We will review it within 2-3 business days.' 
    };
  } catch (error) {
    console.error('[submitProviderApplication] Error:', error);
    return { success: false, error: 'Failed to submit application' };
  }
}

/**
 * Get user's application status
 */
export async function getUserApplicationStatus(userId: string) {
  try {
    if (!db) {
      return { success: false, error: 'Firestore not initialized' };
    }

    const applicationsQuery = query(
      collection(db, 'provider_applications'),
      where('applicantUserId', '==', userId),
      orderBy('submittedAt', 'desc')
    );

    const snapshot = await getDocs(applicationsQuery);

    if (snapshot.empty) {
      return { success: true, hasApplication: false };
    }

    const latestApp = snapshot.docs[0];
    const appData = latestApp.data() as ProviderApplicationData;

    return {
      success: true,
      hasApplication: true,
      application: {
        id: latestApp.id,
        ...appData,
        // Serialize Timestamps to plain numbers for Client Components
        submittedAt: appData.submittedAt instanceof Timestamp ? appData.submittedAt.toMillis() : appData.submittedAt,
        reviewedAt: appData.reviewedAt instanceof Timestamp ? appData.reviewedAt.toMillis() : appData.reviewedAt,
      },
    };
  } catch (error) {
    console.error('[getUserApplicationStatus] Error:', error);
    return { success: false, error: 'Failed to fetch application status' };
  }
}

// ============================================
// ADMIN ACTIONS
// ============================================

/**
 * Get all provider applications (admin only)
 */
export async function getAllProviderApplications(status?: ApplicationStatus) {
  try {
    if (!db) {
      return { success: false, error: 'Firestore not initialized' };
    }

    let applicationsQuery;
    
    if (status) {
      applicationsQuery = query(
        collection(db, 'provider_applications'),
        where('status', '==', status),
        orderBy('submittedAt', 'desc')
      );
    } else {
      applicationsQuery = query(
        collection(db, 'provider_applications'),
        orderBy('submittedAt', 'desc')
      );
    }

    const snapshot = await getDocs(applicationsQuery);

    const applications = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        // Serialize Timestamps to plain numbers for Client Components
        submittedAt: data.submittedAt instanceof Timestamp ? data.submittedAt.toMillis() : data.submittedAt,
        reviewedAt: data.reviewedAt instanceof Timestamp ? data.reviewedAt.toMillis() : data.reviewedAt,
        updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : data.updatedAt,
      };
    });

    return {
      success: true,
      applications,
    };
  } catch (error) {
    console.error('[getAllProviderApplications] Error:', error);
    return { success: false, error: 'Failed to fetch applications' };
  }
}

/**
 * Review a provider application (approve or reject)
 */
export async function reviewProviderApplication(input: ReviewApplicationInput, adminUserId: string) {
  try {
    if (!db) {
      return { success: false, error: 'Firestore not initialized' };
    }

    const { applicationId, action, reason } = input;

    // Get application
    const appRef = doc(db, 'provider_applications', applicationId);
    const appSnap = await getDoc(appRef);

    if (!appSnap.exists()) {
      return { success: false, error: 'Application not found' };
    }

    const appData = appSnap.data() as ProviderApplicationData;

    if (appData.status !== 'pending' && appData.status !== 'under_review') {
      return { success: false, error: 'Application has already been reviewed' };
    }

    const newStatus: ApplicationStatus = action === 'approve' ? 'approved' : 'rejected';

    // Update application status
    await updateDoc(appRef, {
      status: newStatus,
      reviewedAt: Timestamp.now(),
      reviewedBy: adminUserId,
      ...(reason && { rejectionReason: reason }),
    });

    // If approved, update user role to provider
    if (action === 'approve') {
      try {
        const userRef = doc(db, 'users', appData.applicantUserId);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          console.error('[reviewProviderApplication] User not found:', appData.applicantUserId);
          return {
            success: false,
            error: 'User account not found. Cannot approve application.',
          };
        }

        // Update user role to provider
        await updateDoc(userRef, {
          role: 'provider',
          providerId: appData.applicantUserId, // Use userId as providerId
          providerApprovedAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
        console.log('[reviewProviderApplication] ✅ User role updated to provider:', appData.applicantUserId);

        // Create provider profile document
        const providerData = {
          userId: appData.applicantUserId, // CRITICAL: Use userId for queries
          email: appData.applicantEmail,
          name: appData.applicantName,
          businessName: appData.businessName,
          businessAddress: appData.businessAddress,
          address: appData.businessAddress, // Alias for compatibility
          city: appData.city,
          phone: appData.phoneNumber,
          phoneNumber: appData.phoneNumber,
          contactPhone: appData.phoneNumber,
          contactEmail: appData.applicantEmail,
          taxId: appData.taxId || '',
          bio: appData.bio,
          yearsOfExperience: appData.yearsOfExperience || 0,
          numberOfBikes: appData.numberOfBikes || 0,
          rating: 0,
          reviewsCount: 0,
          totalBookings: 0,
          totalBikes: 0, // Will be updated when bikes are added
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
          verified: true,
          active: true,
          status: 'active',
          displayName: appData.applicantName, // For admin display
        };

        const providerDocRef = await addDoc(collection(db, 'providers'), providerData);
        console.log('[reviewProviderApplication] ✅ Provider profile created with ID:', providerDocRef.id);
        console.log('[reviewProviderApplication] ✅ Provider userId:', appData.applicantUserId);
        
      } catch (createError) {
        console.error('[reviewProviderApplication] ❌ Error creating provider:', createError);
        return {
          success: false,
          error: 'Failed to create provider profile: ' + (createError as Error).message,
        };
      }

      // TODO: Send approval email to applicant
      return {
        success: true,
        message: 'Application approved! User is now a provider.',
      };
    } else {
      // TODO: Send rejection email to applicant
      return {
        success: true,
        message: 'Application rejected.',
      };
    }
  } catch (error) {
    console.error('[reviewProviderApplication] Error:', error);
    return { success: false, error: 'Failed to review application' };
  }
}

/**
 * Set application to under review
 */
export async function setApplicationUnderReview(applicationId: string, adminUserId: string) {
  try {
    if (!db) {
      return { success: false, error: 'Firestore not initialized' };
    }

    const appRef = doc(db, 'provider_applications', applicationId);
    await updateDoc(appRef, {
      status: 'under_review',
      reviewedBy: adminUserId,
      updatedAt: Timestamp.now(),
    });

    return { success: true, message: 'Application marked as under review' };
  } catch (error) {
    console.error('[setApplicationUnderReview] Error:', error);
    return { success: false, error: 'Failed to update application' };
  }
}
