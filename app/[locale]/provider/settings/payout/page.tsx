'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import {
  CreditCard,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Loader2,
  Settings,
  DollarSign,
  Clock,
  Shield,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  getProviderPayoutSettings,
  saveProviderPayoutSettings,
  connectPayPalAccount,
  verifyProviderPayPalAccount,
  getProviderPayoutSummary,
  isPayoutSystemInSandboxMode,
} from '@/app/actions/payouts';
import { ProviderPayoutSettings, PayoutSummary } from '@/lib/types/payout';

export default function PayoutSettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const searchParams = useSearchParams();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<ProviderPayoutSettings | null>(null);
  const [summary, setSummary] = useState<PayoutSummary | null>(null);
  const [isTestMode, setIsTestMode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [paypalEmail, setPaypalEmail] = useState('');

  // Check for return from PayPal connection
  const registrationStatus = searchParams.get('status');

  useEffect(() => {
    if (!user) {
      router.push(`/${locale}/login`);
      return;
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, locale, router]);

  useEffect(() => {
    if (registrationStatus === 'complete') {
      handleVerifyAccount();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registrationStatus]);

  const loadData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const [settingsResult, summaryResult, sandboxMode] = await Promise.all([
        getProviderPayoutSettings(user.uid),
        getProviderPayoutSummary(user.uid),
        isPayoutSystemInSandboxMode(),
      ]);

      if (settingsResult.success && settingsResult.settings) {
        setSettings(settingsResult.settings);
      }
      if (summaryResult.success && summaryResult.summary) {
        setSummary(summaryResult.summary);
      }
      setIsTestMode(sandboxMode);
    } catch (err: any) {
      setError(err.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectPayPal = async () => {
    if (!user) return;
    
    if (!paypalEmail || !paypalEmail.includes('@')) {
      setError('Please enter a valid PayPal email address');
      return;
    }
    
    setSaving(true);
    setError('');
    
    try {
      const result = await connectPayPalAccount(
        user.uid,
        paypalEmail,
        user.displayName || 'Provider'
      );

      if (result.success) {
        setSuccess('PayPal account connected successfully!');
        await loadData(); // Reload settings
      } else {
        setError(result.error || 'Failed to connect PayPal account');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect PayPal');
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyAccount = async () => {
    if (!user) return;
    
    setVerifying(true);
    setError('');
    
    try {
      const result = await verifyProviderPayPalAccount(user.uid);
      
      if (result.success) {
        setSuccess(`PayPal account verified! Status: ${result.status}`);
        await loadData(); // Reload settings
      } else {
        setError(result.error || 'Verification failed');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!user || !settings) return;
    
    setSaving(true);
    setError('');
    
    try {
      const result = await saveProviderPayoutSettings(user.uid, {
        autoPayoutEnabled: settings.autoPayoutEnabled,
        minimumPayoutAmount: settings.minimumPayoutAmount,
        payoutFrequency: settings.payoutFrequency,
      });

      if (result.success) {
        setSuccess('Settings saved successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(result.error || 'Failed to save settings');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-ocean" />
      </div>
    );
  }

  const isPayPalActive = settings?.paypal?.status === 'active';
  const isPayPalPending = settings?.paypal?.status === 'pending';

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Payout Settings</h1>
          <p className="text-muted mt-1">Manage how you receive payments for your bookings</p>
        </div>
        {isTestMode && (
          <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-sm font-medium rounded-full">
            SANDBOX MODE
          </span>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-600 dark:text-green-400">{success}</p>
        </div>
      )}

      {/* Payout Summary */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted mb-1">
              <DollarSign className="w-4 h-4" />
              <span className="text-sm">Total Earnings</span>
            </div>
            <p className="text-2xl font-bold text-text">€{summary.totalEarnings.toFixed(2)}</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted mb-1">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">Paid Out</span>
            </div>
            <p className="text-2xl font-bold text-green-600">€{summary.totalPaidOut.toFixed(2)}</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-sm">Pending</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600">€{summary.pendingPayout.toFixed(2)}</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-muted mb-1">
              <ArrowRight className="w-4 h-4" />
              <span className="text-sm">Available</span>
            </div>
            <p className="text-2xl font-bold text-ocean">€{summary.availableForPayout.toFixed(2)}</p>
          </div>
        </div>
      )}

      {/* PayPal Connection */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <CreditCard className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-text">PayPal Account</h2>
            <p className="text-sm text-muted mt-1">
              Connect your PayPal account to receive automatic payouts for completed bookings.
              {!isTestMode && <span className="block mt-1 text-xs">Payouts typically arrive within 1-3 business days.</span>}
            </p>

            {isPayPalActive ? (
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-700 dark:text-green-400">
                    PayPal Connected
                  </span>
                </div>
                <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                  Email: {settings?.paypal?.email}
                </p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  Verified: {settings?.paypal?.verifiedAt ? new Date(settings.paypal.verifiedAt).toLocaleDateString() : 'Yes'}
                </p>
              </div>
            ) : isPayPalPending ? (
              <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-yellow-600" />
                  <span className="font-medium text-yellow-700 dark:text-yellow-400">
                    Verification Pending
                  </span>
                </div>
                <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-1">
                  Your PayPal account is being verified.
                </p>
                <button
                  onClick={handleVerifyAccount}
                  disabled={verifying}
                  className="mt-3 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium text-sm flex items-center gap-2 disabled:opacity-50"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Verify Account
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-sm font-medium text-text mb-1">
                    PayPal Email Address
                  </label>
                  <input
                    type="email"
                    value={paypalEmail}
                    onChange={(e) => setPaypalEmail(e.target.value)}
                    placeholder="your-paypal@email.com"
                    className="w-full max-w-md px-4 py-2 rounded-lg border border-border bg-surface text-text focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-muted mt-1">
                    Enter the email address associated with your PayPal account.
                  </p>
                </div>
                <button
                  onClick={handleConnectPayPal}
                  disabled={saving || !paypalEmail}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-semibold flex items-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <ExternalLink className="w-5 h-5" />
                      Connect PayPal Account
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payout Settings */}
      {isPayPalActive && settings && (
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Settings className="w-5 h-5 text-ocean" />
            <h2 className="text-lg font-semibold text-text">Payout Preferences</h2>
          </div>

          <div className="space-y-6">
            {/* Auto Payout Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-text">Automatic Payouts</h3>
                <p className="text-sm text-muted">
                  Automatically receive payouts when bookings are completed
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoPayoutEnabled}
                  onChange={(e) => setSettings({ ...settings, autoPayoutEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-ocean rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-ocean"></div>
              </label>
            </div>

            {/* Minimum Payout Amount */}
            <div>
              <label className="block font-medium text-text mb-2">
                Minimum Payout Amount (EUR)
              </label>
              <input
                type="number"
                min="10"
                max="1000"
                value={settings.minimumPayoutAmount}
                onChange={(e) => setSettings({ ...settings, minimumPayoutAmount: Number(e.target.value) })}
                className="w-full max-w-xs px-4 py-2 rounded-lg border border-border bg-surface text-text focus:ring-2 focus:ring-ocean focus:border-transparent"
              />
              <p className="text-sm text-muted mt-1">
                Payouts will only be processed when your available balance exceeds this amount.
              </p>
            </div>

            {/* Payout Frequency */}
            <div>
              <label className="block font-medium text-text mb-2">
                Payout Frequency
              </label>
              <select
                value={settings.payoutFrequency}
                onChange={(e) => setSettings({ ...settings, payoutFrequency: e.target.value as any })}
                className="w-full max-w-xs px-4 py-2 rounded-lg border border-border bg-surface text-text focus:ring-2 focus:ring-ocean focus:border-transparent"
              >
                <option value="immediate">Immediate (after each booking)</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            {/* Save Button */}
            <div className="pt-4 border-t border-border">
              <button
                onClick={handleSaveSettings}
                disabled={saving}
                className="px-6 py-2 bg-ocean hover:bg-ocean/90 text-white rounded-lg font-semibold flex items-center gap-2 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Settings'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Security Info */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-start gap-4">
          <Shield className="w-6 h-6 text-ocean flex-shrink-0" />
          <div>
            <h3 className="font-medium text-text">Secure Payments</h3>
            <p className="text-sm text-muted mt-1">
              All payouts are processed securely through PayPal. Your banking information is never stored on our servers.
              Platform commission (15%) is automatically deducted, and you receive 85% of every booking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
