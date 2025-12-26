'use client';

export const dynamic = "force-dynamic";

import { useState } from 'react';
import { DollarSign, Globe, Calendar, Shield, Bell, Wrench } from 'lucide-react';

export default function SettingsPage() {
  const [commissionRate, setCommissionRate] = useState(15);
  const [maxBookingDays, setMaxBookingDays] = useState(30);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text">System Settings</h1>
        <p className="text-muted mt-1">Configure platform-wide settings and defaults</p>
      </div>

      {/* Commission Settings */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <DollarSign className="text-green-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-text">Platform Settings</h2>
            <p className="text-sm text-muted">General platform configuration</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Platform Fee Structure
              </label>
              <input
                type="text"
                value="Standard Fee Applied"
                disabled
                className="w-full px-4 py-3 bg-surface border border-border rounded-lg opacity-75"
              />
              <p className="text-xs text-muted mt-1">Fee structure is automatically managed by the platform</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Provider Payout (%)
              </label>
              <input
                type="number"
                value={100 - commissionRate}
                disabled
                className="w-full px-4 py-3 bg-surface border border-border rounded-lg opacity-50"
              />
              <p className="text-xs text-muted mt-1">Automatically calculated</p>
            </div>
          </div>
        </div>
      </div>

      {/* Currency Settings */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Globe className="text-blue-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-text">Currency & Languages</h2>
            <p className="text-sm text-muted">Supported currencies and languages</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-2">Supported Currencies</label>
            <div className="flex flex-wrap gap-2">
              {['EUR', 'USD', 'IDR'].map((currency) => (
                <label key={currency} className="flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg cursor-pointer hover:bg-border">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-sm font-medium text-text">{currency}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-2">Supported Languages</label>
            <div className="flex flex-wrap gap-2">
              {['English', 'Español'].map((lang) => (
                <label key={lang} className="flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg cursor-pointer hover:bg-border">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-sm font-medium text-text">{lang}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Settings */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Calendar className="text-purple-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-text">Booking Configuration</h2>
            <p className="text-sm text-muted">Booking rules and limitations</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Maximum Booking Length (days)
              </label>
              <input
                type="number"
                value={maxBookingDays}
                onChange={(e) => setMaxBookingDays(Number(e.target.value))}
                className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                Default Delivery Fee (EUR)
              </label>
              <input
                type="number"
                defaultValue={10}
                className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <Bell className="text-orange-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-text">Notifications</h2>
            <p className="text-sm text-muted">Email and SMS notification settings</p>
          </div>
        </div>
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 bg-surface rounded-lg cursor-pointer hover:bg-border">
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <div className="flex-1">
              <p className="text-sm font-medium text-text">Send booking confirmation emails</p>
              <p className="text-xs text-muted">Notify users after successful booking</p>
            </div>
          </label>
          <label className="flex items-center gap-3 p-3 bg-surface rounded-lg cursor-pointer hover:bg-border">
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <div className="flex-1">
              <p className="text-sm font-medium text-text">Send payment receipts</p>
              <p className="text-xs text-muted">Email receipt after payment</p>
            </div>
          </label>
          <label className="flex items-center gap-3 p-3 bg-surface rounded-lg cursor-pointer hover:bg-border">
            <input type="checkbox" defaultChecked className="w-4 h-4" />
            <div className="flex-1">
              <p className="text-sm font-medium text-text">Provider notification on new bookings</p>
              <p className="text-xs text-muted">Notify providers of pending requests</p>
            </div>
          </label>
        </div>
      </div>

      {/* Maintenance Mode */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <Wrench className="text-red-600" size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-text">Maintenance Mode</h2>
            <p className="text-sm text-muted">Disable new bookings temporarily</p>
          </div>
        </div>
        <label className="flex items-center gap-3 p-4 bg-surface border border-border rounded-lg cursor-pointer hover:bg-border">
          <input
            type="checkbox"
            checked={maintenanceMode}
            onChange={(e) => setMaintenanceMode(e.target.checked)}
            className="w-5 h-5"
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-text">Enable Maintenance Mode</p>
            <p className="text-xs text-muted">Prevent new bookings while system is under maintenance</p>
          </div>
          {maintenanceMode && (
            <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
              Active
            </span>
          )}
        </label>
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-4">
        <button className="px-6 py-3 bg-surface border border-border rounded-lg hover:bg-border text-text">
          Cancel
        </button>
        <button className="px-6 py-3 bg-ocean text-white rounded-lg hover:bg-opacity-90">
          Save Changes
        </button>
      </div>
    </div>
  );
}
