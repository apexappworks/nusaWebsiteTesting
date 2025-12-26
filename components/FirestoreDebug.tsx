'use client';

import { useEffect, useState } from 'react';
import { db } from '@/config/config';
import { collection, doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';

export default function FirestoreDebug() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [error, setError] = useState<string>('');
  const [testResult, setTestResult] = useState<string>('');

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      console.log('[FirestoreDebug] Checking Firestore connection...');
      console.log('[FirestoreDebug] Project ID:', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
      
      if (!db) {
        setStatus('error');
        setError('Firestore not initialized - Check environment variables');
        console.error('[FirestoreDebug] Firestore is null');
        return;
      }

      console.log('[FirestoreDebug] Firestore instance exists');

      // Try to write a test document
      const testRef = doc(db, 'test', 'connection');
      const testData = {
        timestamp: Date.now(),
        message: 'Connection test'
      };

      console.log('[FirestoreDebug] Attempting write...');
      await setDoc(testRef, testData);
      console.log('[FirestoreDebug] ✅ Write successful');

      // Try to read it back
      console.log('[FirestoreDebug] Attempting read...');
      const docSnap = await getDoc(testRef);
      
      if (docSnap.exists()) {
        console.log('[FirestoreDebug] ✅ Read successful:', docSnap.data());
        setStatus('connected');
        setTestResult('Connection successful! Bookings will work.');
        
        // Clean up test data
        await deleteDoc(testRef);
        console.log('[FirestoreDebug] Test data cleaned up');
      } else {
        setStatus('error');
        setError('Could not read back test data');
      }
    } catch (err: any) {
      console.error('[FirestoreDebug] ❌ Connection error:', err);
      console.error('[FirestoreDebug] Error code:', err.code);
      console.error('[FirestoreDebug] Error message:', err.message);
      
      setStatus('error');
      
      // Check for specific error types
      if (err.code === 'permission-denied') {
        setError('Permission denied - Check Firestore rules');
      } else if (err.code === 'unavailable') {
        setError('Firestore unavailable - Check internet connection');
      } else if (err.message?.includes('Missing or insufficient permissions')) {
        setError('Missing permissions - Update Firestore rules');
      } else {
        setError(err.message || 'Unknown connection error');
      }
    }
  };

  if (status === 'checking') {
    return (
      <div className="fixed bottom-4 left-4 bg-card border border-border rounded-lg p-4 shadow-lg max-w-sm z-50">
        <div className="flex items-center gap-3">
          <div className="animate-spin h-5 w-5 border-2 border-ocean border-t-transparent rounded-full"></div>
          <span className="text-text">Checking Firestore connection...</span>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    const isPermissionError = error.includes('permission') || error.includes('Permission');
    
    return (
      <div className="fixed bottom-4 left-4 bg-card border border-red-500 rounded-lg p-4 shadow-lg max-w-md z-50">
        <div className="mb-2">
          <span className="text-red-500 font-bold">❌ Firestore Error</span>
        </div>
        <p className="text-sm text-text mb-3 font-semibold">{error}</p>
        
        {isPermissionError && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3 mb-3 text-xs">
            <p className="font-bold mb-2 text-text">📋 To fix this:</p>
            <ol className="list-decimal list-inside space-y-1 text-muted">
              <li>Go to <a href="https://console.firebase.google.com/" target="_blank" rel="noopener" className="text-ocean underline">Firebase Console</a></li>
              <li>Select project: <strong>nusawebsite-54dd0</strong></li>
              <li>Click: <strong>Build → Firestore Database</strong></li>
              <li>Go to <strong>Rules</strong> tab</li>
              <li>Update rules to allow authenticated users</li>
              <li>Click: <strong>Publish</strong></li>
              <li>Refresh this page</li>
            </ol>
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={checkConnection}
            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
          >
            Retry Connection
          </button>
          <a
            href="https://console.firebase.google.com/project/nusawebsite-54dd0/firestore"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 bg-ocean text-white rounded text-sm hover:bg-turquoise transition-colors"
          >
            Open Firebase Console
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 bg-card border border-green-500 rounded-lg p-4 shadow-lg max-w-sm z-50">
      <div className="mb-2">
        <span className="text-green-500 font-bold">✅ Firestore Connected</span>
      </div>
      <p className="text-sm text-muted">{testResult}</p>
    </div>
  );
}
