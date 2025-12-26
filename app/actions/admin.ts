'use server';

import { db } from '@/config/config';
import { doc, updateDoc, getDoc, collection, getDocs, query, where, deleteDoc, setDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { getAdminFirestore, getAdminAuth } from '@/lib/firebase-admin';

/**
 * Check if user has admin role using Admin SDK
 */
export async function isAdmin(userId: string): Promise<boolean> {
  try {
    console.log('[isAdmin] Checking admin role for user:', userId);
    
    // Try Admin SDK first
    try {
      const adminDb = getAdminFirestore();
      const userDoc = await adminDb.collection('users').doc(userId).get();
      
      if (userDoc.exists) {
        const userData = userDoc.data();
        const isAdmin = userData?.role === 'admin';
        console.log('[isAdmin] Admin SDK check:', isAdmin, 'role:', userData?.role);
        return isAdmin;
      }
    } catch (adminError) {
      console.warn('[isAdmin] Admin SDK not available, falling back to client Firestore:', adminError);
    }
    
    // Fallback to client Firestore
    if (db) {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const isAdmin = userData?.role === 'admin';
        console.log('[isAdmin] Client Firestore check:', isAdmin, 'role:', userData?.role);
        return isAdmin;
      }
    }
    
    console.error('[isAdmin] User document not found:', userId);
    return false;
  } catch (error) {
    console.error('[isAdmin] Error checking admin role:', error);
    return false;
  }
}

/**
 * Set custom claims for admin role (call this once to make a user admin)
 */
export async function setAdminClaim(userId: string) {
  try {
    const adminAuth = getAdminAuth();
    await adminAuth.setCustomUserClaims(userId, { admin: true });
    console.log(`✅ Admin claim set for user: ${userId}`);
    return { success: true };
  } catch (error) {
    console.error('Error setting admin claim:', error);
    throw new Error('Failed to set admin claim');
  }
}

/**
 * USER MANAGEMENT
 */

export async function suspendUser(adminId: string, userId: string, reason?: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await updateDoc(doc(db, 'users', userId), {
      suspended: true,
      suspendedAt: new Date(),
      suspendedBy: adminId,
      suspensionReason: reason || 'No reason provided',
      updatedAt: new Date(),
    });

    revalidatePath('/admin/users');
    return { success: true };
  } catch (error) {
    console.error('Error suspending user:', error);
    throw new Error('Failed to suspend user');
  }
}

export async function unsuspendUser(adminId: string, userId: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await updateDoc(doc(db, 'users', userId), {
      suspended: false,
      suspendedAt: null,
      suspendedBy: null,
      suspensionReason: null,
      updatedAt: new Date(),
    });

    revalidatePath('/admin/users');
    return { success: true };
  } catch (error) {
    console.error('Error unsuspending user:', error);
    throw new Error('Failed to unsuspend user');
  }
}

export async function verifyUser(adminId: string, userId: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await updateDoc(doc(db, 'users', userId), {
      verified: true,
      verifiedAt: new Date(),
      verifiedBy: adminId,
      updatedAt: new Date(),
    });

    revalidatePath('/admin/users');
    return { success: true };
  } catch (error) {
    console.error('Error verifying user:', error);
    throw new Error('Failed to verify user');
  }
}

/**
 * PROVIDER MANAGEMENT
 */

export async function approveProvider(adminId: string, providerId: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    // Update user document
    const userQuery = query(collection(db, 'users'), where('providerId', '==', providerId));
    const userSnapshot = await getDocs(userQuery);
    
    if (!userSnapshot.empty) {
      const userDoc = userSnapshot.docs[0];
      await updateDoc(doc(db, 'users', userDoc.id), {
        verified: true,
        verifiedAt: new Date(),
        verifiedBy: adminId,
        updatedAt: new Date(),
      });
    }

    // Update provider document if exists
    const providerDoc = doc(db, 'providers', providerId);
    const providerSnap = await getDoc(providerDoc);
    
    if (providerSnap.exists()) {
      await updateDoc(providerDoc, {
        verified: true,
        verifiedAt: new Date(),
        verifiedBy: adminId,
        status: 'active',
        updatedAt: new Date(),
      });
    }

    revalidatePath('/admin/providers');
    return { success: true };
  } catch (error) {
    console.error('Error approving provider:', error);
    throw new Error('Failed to approve provider');
  }
}

export async function rejectProvider(adminId: string, providerId: string, reason: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    const providerDoc = doc(db, 'providers', providerId);
    await updateDoc(providerDoc, {
      verified: false,
      status: 'rejected',
      rejectedAt: new Date(),
      rejectedBy: adminId,
      rejectionReason: reason,
      updatedAt: new Date(),
    });

    revalidatePath('/admin/providers');
    return { success: true };
  } catch (error) {
    console.error('Error rejecting provider:', error);
    throw new Error('Failed to reject provider');
  }
}

export async function suspendProvider(adminId: string, providerId: string, reason: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    const providerDoc = doc(db, 'providers', providerId);
    await updateDoc(providerDoc, {
      status: 'suspended',
      suspendedAt: new Date(),
      suspendedBy: adminId,
      suspensionReason: reason,
      updatedAt: new Date(),
    });

    revalidatePath('/admin/providers');
    return { success: true };
  } catch (error) {
    console.error('Error suspending provider:', error);
    throw new Error('Failed to suspend provider');
  }
}

/**
 * MOTORCYCLE MANAGEMENT
 */

export async function approveBike(adminId: string, bikeId: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await updateDoc(doc(db, 'bikes', bikeId), {
      active: true,
      rejected: false,
      approvedAt: new Date(),
      approvedBy: adminId,
      rejectedAt: null,
      rejectedBy: null,
      rejectionReason: null,
      updatedAt: new Date(),
    });

    revalidatePath('/admin/motorcycles');
    return { success: true };
  } catch (error) {
    console.error('Error approving bike:', error);
    throw new Error('Failed to approve bike');
  }
}

export async function rejectBike(adminId: string, bikeId: string, reason: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await updateDoc(doc(db, 'bikes', bikeId), {
      rejected: true,
      rejectedAt: new Date(),
      rejectedBy: adminId,
      rejectionReason: reason,
      updatedAt: new Date(),
    });

    revalidatePath('/admin/motorcycles');
    return { success: true };
  } catch (error) {
    console.error('Error rejecting bike:', error);
    throw new Error('Failed to reject bike');
  }
}

export async function disableBike(adminId: string, bikeId: string, reason: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await updateDoc(doc(db, 'bikes', bikeId), {
      active: false,
      disabledAt: new Date(),
      disabledBy: adminId,
      disableReason: reason,
      updatedAt: new Date(),
    });

    revalidatePath('/admin/motorcycles');
    return { success: true };
  } catch (error) {
    console.error('Error disabling bike:', error);
    throw new Error('Failed to disable bike');
  }
}

export async function deleteBike(adminId: string, bikeId: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await deleteDoc(doc(db, 'bikes', bikeId));
    revalidatePath('/admin/motorcycles');
    return { success: true };
  } catch (error) {
    console.error('Error deleting bike:', error);
    throw new Error('Failed to delete bike');
  }
}

/**
 * BOOKING MANAGEMENT
 */

export async function cancelBookingAdmin(adminId: string, bookingId: string, reason: string) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'canceled',
      canceledAt: new Date(),
      canceledBy: adminId,
      cancelReason: reason,
      audit: {
        updatedBy: adminId,
        reason: `Admin cancellation: ${reason}`,
      },
      updatedAt: new Date(),
    });

    revalidatePath('/admin/bookings');
    return { success: true };
  } catch (error) {
    console.error('Error canceling booking:', error);
    throw new Error('Failed to cancel booking');
  }
}

export async function refundBooking(adminId: string, bookingId: string, refundAmount: number, refundType: 'full' | 'partial') {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      refunded: true,
      refundAmount,
      refundType,
      refundedAt: new Date(),
      refundedBy: adminId,
      updatedAt: new Date(),
    });

    // TODO: Process actual refund via Stripe

    revalidatePath('/admin/bookings');
    revalidatePath('/admin/payments');
    return { success: true };
  } catch (error) {
    console.error('Error refunding booking:', error);
    throw new Error('Failed to refund booking');
  }
}

/**
 * SETTINGS MANAGEMENT
 */

export async function updatePlatformSettings(adminId: string, settings: any) {
  if (!db) throw new Error('Firestore not initialized');
  if (!(await isAdmin(adminId))) throw new Error('Unauthorized');

  try {
    const settingsDoc = doc(db, 'platformSettings', 'config');
    await setDoc(settingsDoc, {
      ...settings,
      updatedAt: new Date(),
      updatedBy: adminId,
    }, { merge: true });

    revalidatePath('/admin/settings');
    return { success: true };
  } catch (error) {
    console.error('Error updating settings:', error);
    throw new Error('Failed to update settings');
  }
}

/**
 * AUDIT LOG
 */

export async function logAdminAction(adminId: string, action: string, details: any) {
  if (!db) return;

  try {
    const logsCollection = collection(db, 'adminLogs');
    await setDoc(doc(logsCollection), {
      adminId,
      action,
      details,
      timestamp: new Date(),
      ip: 'server',
    });
  } catch (error) {
    console.error('Error logging admin action:', error);
  }
}
