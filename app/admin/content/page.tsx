'use client';

export const dynamic = "force-dynamic";

import { FileText, Globe, HelpCircle, Shield, Mail, ImageIcon } from 'lucide-react';

const contentSections = [
  { icon: ImageIcon, title: 'Homepage Banners', description: 'Manage promotional banners and hero images', count: 3 },
  { icon: FileText, title: 'Landing Page Content', description: 'Update homepage text and sections', count: 8 },
  { icon: Globe, title: 'Multilingual Content', description: 'Manage EN/ES translations', count: 2 },
  { icon: HelpCircle, title: 'FAQs', description: 'Frequently asked questions', count: 15 },
  { icon: Shield, title: 'Terms & Privacy', description: 'Legal documents and policies', count: 2 },
  { icon: Mail, title: 'Email Templates', description: 'Customize notification emails', count: 12 },
];

export default function ContentManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text">Content & CMS</h1>
        <p className="text-muted mt-1">Manage platform content and multilingual translations</p>
      </div>

      {/* Content Sections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contentSections.map((section) => {
          const Icon = section.icon;
          return (
            <div key={section.title} className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-ocean bg-opacity-10 rounded-lg flex items-center justify-center">
                  <Icon className="text-ocean" size={24} />
                </div>
                <span className="px-3 py-1 bg-surface border border-border rounded-full text-sm font-medium text-muted">
                  {section.count} items
                </span>
              </div>
              <h3 className="text-lg font-semibold text-text mb-2">{section.title}</h3>
              <p className="text-sm text-muted">{section.description}</p>
              <button className="mt-4 text-sm text-ocean hover:underline font-medium">
                Manage →
              </button>
            </div>
          );
        })}
      </div>

      {/* Recent Updates */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-text mb-6">Recent Content Updates</h2>
        <div className="space-y-4">
          {[
            { section: 'Homepage Banner', action: 'Updated summer promotion image', user: 'Admin', time: '2 hours ago' },
            { section: 'FAQs', action: 'Added new question about cancellation policy', user: 'Admin', time: '1 day ago' },
            { section: 'Email Templates', action: 'Modified booking confirmation email', user: 'Support', time: '2 days ago' },
            { section: 'Terms & Conditions', action: 'Updated refund policy section', user: 'Admin', time: '5 days ago' },
          ].map((update, index) => (
            <div key={index} className="flex items-start gap-4 p-4 bg-surface rounded-lg">
              <FileText className="text-ocean mt-1" size={20} />
              <div className="flex-1">
                <p className="text-sm font-medium text-text">{update.section}</p>
                <p className="text-sm text-muted mt-1">{update.action}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-muted">by {update.user}</span>
                  <span className="text-xs text-muted">•</span>
                  <span className="text-xs text-muted">{update.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Language Support */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-text mb-6">Language Support</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-surface rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Globe className="text-ocean" size={20} />
                <span className="font-semibold text-text">English</span>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">Active</span>
            </div>
            <p className="text-sm text-muted">100% translated</p>
          </div>
          <div className="p-4 bg-surface rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Globe className="text-ocean" size={20} />
                <span className="font-semibold text-text">Español</span>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">Active</span>
            </div>
            <p className="text-sm text-muted">100% translated</p>
          </div>
        </div>
      </div>
    </div>
  );
}
