'use client';

export const dynamic = "force-dynamic";

import { useState } from 'react';
import { Search, UserCheck, Ban, CheckCircle, XCircle, Shield } from 'lucide-react';
import { useUsers } from '@/lib/hooks/useUsers';
import { suspendUser, unsuspendUser, verifyUser } from '@/app/actions/admin';
import { useAuth } from '@/lib/firebase/AuthProvider';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

export default function UsersManagement() {
  const { user: currentUser } = useAuth();
  const { users, loading, refetch } = useUsers();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'suspend' | 'unsuspend' | 'verify';
    userId: string;
    userName: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'active' && !user.suspended) ||
                         (filterStatus === 'suspended' && user.suspended);
    return matchesSearch && matchesFilter;
  });

  // Calculate stats
  const stats = {
    total: users.length,
    active: users.filter(u => !u.suspended).length,
    suspended: users.filter(u => u.suspended).length,
    unverified: users.filter(u => !u.verified && u.role === 'provider').length,
  };

  // Handle actions
  const handleAction = async () => {
    if (!confirmAction || !currentUser) return;

    setIsProcessing(true);
    try {
      switch (confirmAction.type) {
        case 'suspend':
          await suspendUser(currentUser.uid, confirmAction.userId, 'Admin suspension');
          break;
        case 'unsuspend':
          await unsuspendUser(currentUser.uid, confirmAction.userId);
          break;
        case 'verify':
          await verifyUser(currentUser.uid, confirmAction.userId);
          break;
      }
      await refetch();
      setShowConfirm(false);
      setConfirmAction(null);
    } catch (error) {
      console.error('Error performing action:', error);
      alert('Failed to perform action');
    } finally {
      setIsProcessing(false);
    }
  };

  const openConfirmDialog = (type: 'suspend' | 'unsuspend' | 'verify', userId: string, userName: string) => {
    setConfirmAction({ type, userId, userName });
    setShowConfirm(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-ocean mx-auto mb-4"></div>
          <p className="text-muted">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text">User Management</h1>
        <p className="text-muted mt-1">Manage all platform users</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Total Users</p>
          <p className="text-2xl font-bold text-text mt-1">{stats.total}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Active Users</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.active}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Suspended</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{stats.suspended}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-sm text-muted">Unverified Providers</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.unverified}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={20} />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-surface border-b border-border">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">User</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Email</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Role</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted">
                    {searchTerm ? 'No users found matching your search' : 'No users yet'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border hover:bg-surface">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-text">
                          {user.name || 'Unnamed User'}
                        </span>
                        {user.verified && (
                          <UserCheck size={16} className="text-green-500" />
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-muted">{user.email}</td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                        user.role === 'provider' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                        user.suspended
                          ? 'bg-red-100 text-red-700' 
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {user.suspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        {!user.suspended ? (
                          <button
                            onClick={() => openConfirmDialog('suspend', user.id, user.name || user.email)}
                            className="p-2 hover:bg-red-50 rounded-lg group"
                            title="Suspend User"
                          >
                            <Ban size={18} className="text-muted group-hover:text-red-600" />
                          </button>
                        ) : (
                          <button
                            onClick={() => openConfirmDialog('unsuspend', user.id, user.name || user.email)}
                            className="p-2 hover:bg-green-50 rounded-lg group"
                            title="Unsuspend User"
                          >
                            <CheckCircle size={18} className="text-muted group-hover:text-green-600" />
                          </button>
                        )}
                        {user.role === 'provider' && !user.verified && (
                          <button
                            onClick={() => openConfirmDialog('verify', user.id, user.name || user.email)}
                            className="p-2 hover:bg-blue-50 rounded-lg group"
                            title="Verify Provider"
                          >
                            <Shield size={18} className="text-muted group-hover:text-blue-600" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => {
          setShowConfirm(false);
          setConfirmAction(null);
        }}
        onConfirm={handleAction}
        title={
          confirmAction?.type === 'suspend' ? 'Suspend User' :
          confirmAction?.type === 'unsuspend' ? 'Unsuspend User' :
          'Verify Provider'
        }
        message={
          confirmAction?.type === 'suspend' 
            ? `Are you sure you want to suspend ${confirmAction?.userName}? They will not be able to access their account.`
            : confirmAction?.type === 'unsuspend'
            ? `Are you sure you want to unsuspend ${confirmAction?.userName}? They will regain access to their account.`
            : `Are you sure you want to verify ${confirmAction?.userName} as a provider?`
        }
        confirmText={
          confirmAction?.type === 'suspend' ? 'Suspend' :
          confirmAction?.type === 'unsuspend' ? 'Unsuspend' :
          'Verify'
        }
        variant={
          confirmAction?.type === 'suspend' ? 'danger' :
          confirmAction?.type === 'unsuspend' ? 'warning' :
          'info'
        }
        isLoading={isProcessing}
      />
    </div>
  );
}
