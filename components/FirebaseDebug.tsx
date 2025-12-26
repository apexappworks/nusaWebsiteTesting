'use client';

import { useEffect, useState } from 'react';
import { rtdb } from '@/config/config';
import { ref, set, get, remove } from 'firebase/database';

export default function FirebaseDebug() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [error, setError] = useState<string>('');
  const [testResult, setTestResult] = useState<string>('');

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      console.log('[FirebaseDebug] Checking RTDB connection...');
      console.log('[FirebaseDebug] Database URL:', process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL);
      
      if (!rtdb) {
        setStatus('error');
        setError('RTDB not initialized - Check environment variables');
        console.error('[FirebaseDebug] RTDB is null');
        return;
      }

      console.log('[FirebaseDebug] RTDB instance exists');

      // Try to write a test value
      const testRef = ref(rtdb, 'test/connection');
      const testData = {
        timestamp: Date.now(),
        message: 'Connection test'
      };

      console.log('[FirebaseDebug] Attempting write to:', testRef.toString());
      await set(testRef, testData);
      console.log('[FirebaseDebug] ✅ Write successful');

      // Try to read it back
      console.log('[FirebaseDebug] Attempting read...');
      const snapshot = await get(testRef);
      
      if (snapshot.exists()) {
        console.log('[FirebaseDebug] ✅ Read successful:', snapshot.val());
        setStatus('connected');
        setTestResult('Connection successful! Bookings will work.');
        
        // Clean up test data
        await remove(testRef);
        console.log('[FirebaseDebug] Test data cleaned up');
      } else {
        setStatus('error');
        setError('Could not read back test data');
      }
    } catch (err: any) {
      console.error('[FirebaseDebug] ❌ Connection error:', err);
      console.error('[FirebaseDebug] Error code:', err.code);
      console.error('[FirebaseDebug] Error message:', err.message);
      
      setStatus('error');
      
      // Check for specific error types
      if (err.code === 'PERMISSION_DENIED') {
        setError('Permission denied - Database rules blocking access');
      } else if (err.message?.includes('not found') || err.message?.includes('404')) {
        setError('Database instance does not exist');
      } else if (err.message?.includes('Failed to get document')) {
        setError('Cannot connect to database - Instance may not exist');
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
          <span className="text-text">Checking Firebase connection...</span>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    const isNotFound = error.includes('not exist') || error.includes('404') || error.includes('Cannot connect');
    
    return (
      <div className="fixed bottom-4 left-4 bg-card border border-red-500 rounded-lg p-4 shadow-lg max-w-md z-50">
        <div className="mb-2">
          <span className="text-red-500 font-bold">❌ Firebase RTDB Error</span>
        </div>
        <p className="text-sm text-text mb-3 font-semibold">{error}</p>
        
        {isNotFound && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3 mb-3 text-xs">
            <p className="font-bold mb-2 text-text">📋 To fix this:</p>
            <ol className="list-decimal list-inside space-y-1 text-muted">
              <li>Go to <a href="https://console.firebase.google.com/" target="_blank" rel="noopener" className="text-ocean underline">Firebase Console</a></li>
              <li>Select project: <strong>nusawebsite-54dd0</strong></li>
              <li>Click: <strong>Build → Realtime Database</strong></li>
              <li>Click: <strong>Create Database</strong></li>
              <li>Choose location: <strong>us-central1</strong></li>
              <li>Start in: <strong>Test mode</strong></li>
              <li>Click: <strong>Enable</strong></li>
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
            href="https://console.firebase.google.com/project/nusawebsite-54dd0/database"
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
        <span className="text-green-500 font-bold">✅ Firebase Connected</span>
      </div>
      <p className="text-sm text-muted">{testResult}</p>
    </div>
  );
}
