'use client';

export const dynamic = "force-dynamic";

import { useState, useEffect } from 'react';
import { getAllProviderApplications, reviewProviderApplication, setApplicationUnderReview } from '@/app/actions/providerApplication';
import type { ApplicationStatus } from '@/app/actions/providerApplication';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { CheckCircle, XCircle, Clock, Eye, FileText, User, Building2, Phone, MapPin } from 'lucide-react';

export default function ProviderApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'all'>('all');
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const fetchApplications = async () => {
    setLoading(true);
    const result = await getAllProviderApplications(
      filterStatus === 'all' ? undefined : filterStatus
    );
    if (result.success) {
      setApplications(result.applications || []);
    }
    setLoading(false);
  };

  const handleReview = async (applicationId: string, action: 'approve' | 'reject') => {
    if (!user) return;

    let reason: string | undefined;
    
    if (action === 'reject') {
      reason = prompt('Reason for rejection (optional):') || undefined;
      if (reason === null) return; // User cancelled
    } else {
      if (!confirm('Approve this provider application?')) return;
    }

    setActionLoading(true);
    const result = await reviewProviderApplication(
      { applicationId, action, reason },
      user.uid
    );

    if (result.success) {
      alert(result.message);
      fetchApplications();
      setSelectedApp(null);
    } else {
      alert(result.error);
    }
    setActionLoading(false);
  };

  const handleSetUnderReview = async (applicationId: string) => {
    if (!user) return;
    
    setActionLoading(true);
    const result = await setApplicationUnderReview(applicationId, user.uid);
    
    if (result.success) {
      fetchApplications();
      setSelectedApp(null);
    } else {
      alert(result.error);
    }
    setActionLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
      case 'approved': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'rejected': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'under_review': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={16} />;
      case 'approved': return <CheckCircle size={16} />;
      case 'rejected': return <XCircle size={16} />;
      case 'under_review': return <FileText size={16} />;
      default: return <Clock size={16} />;
    }
  };

  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === 'pending').length,
    approved: applications.filter(a => a.status === 'approved').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
    underReview: applications.filter(a => a.status === 'under_review').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text">Provider Applications</h1>
        <p className="text-muted mt-1">Review and approve provider applications</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm text-muted mb-1">Total</p>
          <p className="text-2xl font-bold text-text">{stats.total}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm text-muted mb-1">Pending</p>
          <p className="text-2xl font-bold text-orange-600">{stats.pending}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm text-muted mb-1">Under Review</p>
          <p className="text-2xl font-bold text-blue-600">{stats.underReview}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm text-muted mb-1">Approved</p>
          <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm text-muted mb-1">Rejected</p>
          <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'under_review', 'approved', 'rejected'] as const).map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterStatus === status
                ? 'bg-ocean text-white'
                : 'bg-surface border border-border text-text hover:bg-border'
            }`}
          >
            {status === 'all' ? 'All' : status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
          </button>
        ))}
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-card border border-border rounded-xl h-40" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <FileText className="mx-auto text-muted mb-4" size={48} />
          <h3 className="text-xl font-bold text-text mb-2">No applications</h3>
          <p className="text-muted">
            {filterStatus === 'all' 
              ? 'No provider applications have been submitted yet'
              : `No ${filterStatus} applications`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => (
            <div key={app.id} className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-text">{app.businessName}</h3>
                    <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(app.status)}`}>
                      {getStatusIcon(app.status)}
                      {app.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-muted">
                    Applicant: {app.applicantName} ({app.applicantEmail})
                  </p>
                </div>
                <button
                  onClick={() => setSelectedApp(selectedApp?.id === app.id ? null : app)}
                  className="px-4 py-2 bg-ocean text-white rounded-lg hover:bg-opacity-90 flex items-center gap-2"
                >
                  <Eye size={16} />
                  {selectedApp?.id === app.id ? 'Hide' : 'View'}
                </button>
              </div>

              {/* Quick Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin size={16} className="text-muted" />
                  <span className="text-text">{app.city}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone size={16} className="text-muted" />
                  <span className="text-text">{app.phoneNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={16} className="text-muted" />
                  <span className="text-text">{app.submittedAt?.toDate?.().toLocaleDateString() || 'N/A'}</span>
                </div>
                {app.yearsOfExperience && (
                  <div className="flex items-center gap-2 text-sm">
                    <User size={16} className="text-muted" />
                    <span className="text-text">{app.yearsOfExperience} years exp.</span>
                  </div>
                )}
              </div>

              {/* Expanded Details */}
              {selectedApp?.id === app.id && (
                <div className="border-t border-border pt-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Business Details */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-text flex items-center gap-2">
                        <Building2 size={18} className="text-ocean" />
                        Business Information
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted">Business Name:</span>
                          <p className="text-text font-medium">{app.businessName}</p>
                        </div>
                        <div>
                          <span className="text-muted">Address:</span>
                          <p className="text-text font-medium">{app.businessAddress}</p>
                        </div>
                        <div>
                          <span className="text-muted">City:</span>
                          <p className="text-text font-medium">{app.city}</p>
                        </div>
                        {app.taxId && (
                          <div>
                            <span className="text-muted">Tax ID:</span>
                            <p className="text-text font-medium">{app.taxId}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Info */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-text flex items-center gap-2">
                        <User size={18} className="text-ocean" />
                        Additional Information
                      </h4>
                      <div className="space-y-2 text-sm">
                        {app.yearsOfExperience && (
                          <div>
                            <span className="text-muted">Years of Experience:</span>
                            <p className="text-text font-medium">{app.yearsOfExperience} years</p>
                          </div>
                        )}
                        {app.numberOfBikes && (
                          <div>
                            <span className="text-muted">Number of Bikes:</span>
                            <p className="text-text font-medium">{app.numberOfBikes}</p>
                          </div>
                        )}
                        <div>
                          <span className="text-muted">Phone:</span>
                          <p className="text-text font-medium">{app.phoneNumber}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-text mb-2">Bio / About Business</h4>
                    <p className="text-sm text-text bg-surface p-4 rounded-lg">{app.bio}</p>
                  </div>

                  {/* Rejection Reason */}
                  {app.status === 'rejected' && app.rejectionReason && (
                    <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-sm text-red-800 dark:text-red-300">
                        <strong>Rejection Reason:</strong> {app.rejectionReason}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  {(app.status === 'pending' || app.status === 'under_review') && (
                    <div className="flex gap-3">
                      {app.status === 'pending' && (
                        <button
                          onClick={() => handleSetUnderReview(app.id)}
                          disabled={actionLoading}
                          className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                        >
                          Mark as Under Review
                        </button>
                      )}
                      <button
                        onClick={() => handleReview(app.id, 'approve')}
                        disabled={actionLoading}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                      >
                        <CheckCircle size={20} />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReview(app.id, 'reject')}
                        disabled={actionLoading}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                      >
                        <XCircle size={20} />
                        Reject
                      </button>
                    </div>
                  )}

                  {app.status === 'approved' && (
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-center">
                      <p className="text-sm text-green-800 dark:text-green-300">
                        ✅ This application has been approved. User is now a provider.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
