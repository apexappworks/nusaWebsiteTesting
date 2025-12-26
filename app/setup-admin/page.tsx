'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/config/config';
import { Shield, CheckCircle, AlertCircle } from 'lucide-react';

export default function SetupAdminPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const makeAdmin = async () => {
    if (!user) {
      setMessage('You must be logged in');
      setSuccess(false);
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      console.log('[SetupAdmin] Making user admin:', user.uid);

      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        role: 'admin',
        updatedAt: new Date(),
      });

      console.log('[SetupAdmin] ✅ User is now admin!');
      setMessage(`Success! User ${user.email} is now an admin. Please refresh the page.`);
      setSuccess(true);
    } catch (error: any) {
      console.error('[SetupAdmin] Error:', error);
      setMessage(`Error: ${error.message}`);
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h1 className="text-2xl font-bold text-text mb-2">Not Logged In</h1>
          <p className="text-muted">Please log in first</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md w-full bg-card border border-border rounded-xl p-8 shadow-lg">
        <div className="text-center mb-6">
          <Shield className="mx-auto text-ocean mb-4" size={64} />
          <h1 className="text-3xl font-bold text-text mb-2">Setup Admin Access</h1>
          <p className="text-muted">Grant yourself admin privileges</p>
        </div>

        <div className="bg-surface rounded-lg p-4 mb-6">
          <p className="text-sm text-muted mb-2">Current User:</p>
          <p className="font-medium text-text">{user.email}</p>
          <p className="text-xs text-muted mt-1">ID: {user.uid}</p>
        </div>

        {message && (
          <div
            className={`rounded-lg p-4 mb-6 ${
              success
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {success ? (
                <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
              ) : (
                <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              )}
              <p className={`text-sm ${success ? 'text-green-800' : 'text-red-800'}`}>
                {message}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={makeAdmin}
          disabled={loading || success}
          className="w-full px-6 py-3 bg-ocean text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Setting up...' : success ? '✅ Admin Setup Complete' : 'Make Me Admin'}
        </button>

        {success && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 font-medium mb-2">Next Steps:</p>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Close this tab</li>
              <li>Go back to admin panel</li>
              <li>Refresh the page (F5)</li>
              <li>Try approving providers again</li>
            </ol>
          </div>
        )}

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-xs text-yellow-800">
            ⚠️ <strong>Warning:</strong> This will give you full admin access to the platform.
            Only use this for your own account.
          </p>
        </div>
      </div>
    </div>
  );
}
