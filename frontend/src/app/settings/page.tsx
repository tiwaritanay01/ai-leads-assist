'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  ShieldCheck,
  Save,
  User,
  Sliders,
  Mail,
  CheckCircle2,
  DollarSign,
  Loader2
} from 'lucide-react';
import { api, BusinessProfile } from '@/lib/api';

export default function SettingsPage() {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Settings State
  const [dailyQuota, setDailyQuota] = useState(5);
  const [autoFollowUp, setAutoFollowUp] = useState(true);
  const [circuitBreakerOnReply, setCircuitBreakerOnReply] = useState(true);

  // Profile Form
  const [developerName, setDeveloperName] = useState('Tanay Tiwari');
  const [businessName, setBusinessName] = useState('Studio Tiwari');
  const [publicEmail, setPublicEmail] = useState('tanay@studio-tiwari.dev');
  const [corePositioning, setCorePositioning] = useState('I turn complex ideas into working digital products.');
  const [supportingPositioning, setSupportingPositioning] = useState(
    'From full-stack applications and scalable backend systems to AI-powered automation and intelligent data solutions, I help businesses turn ideas into reliable software.'
  );

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const [prof, st] = await Promise.all([
        api.getBusinessProfile().catch(() => null),
        api.getSettings().catch(() => null)
      ]);
      if (prof) {
        setProfile(prof);
        setDeveloperName(prof.developerName || 'Tanay Tiwari');
        setBusinessName(prof.businessName || 'Studio Tiwari');
        setPublicEmail(prof.publicEmail || 'tanay@studio-tiwari.dev');
        setCorePositioning(prof.corePositioning || '');
        setSupportingPositioning(prof.supportingPositioning || '');
      }
      if (st) {
        setDailyQuota(st.dailySendingLimit || 5);
        setAutoFollowUp(st.autoFollowUpEnabled ?? true);
        setCircuitBreakerOnReply(st.circuitBreakerOnReply ?? true);
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await Promise.all([
        api.updateBusinessProfile({
          developerName,
          businessName,
          publicEmail,
          corePositioning,
          supportingPositioning
        }),
        api.updateSettings({
          dailySendingLimit: dailyQuota,
          autoFollowUpEnabled: autoFollowUp,
          circuitBreakerOnReply
        })
      ]);
      alert('System settings and executive profile saved successfully.');
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-gray-500">Loading system settings...</div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="text-blue-400" size={20} /> System Configuration & Studio Profile
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Configure outreach limits, anti-spam thresholds, follow-up circuit breakers, and studio positioning.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Sending Limits & Anti-Spam Policy */}
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white border-b border-[#212631] pb-3">
            <Sliders size={16} className="text-blue-400" /> Outreach Safety & Anti-Spam Controls
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                Daily Cold Outreach Quota (Strict Cap)
              </label>
              <input
                type="number"
                min={1}
                max={25}
                value={dailyQuota}
                onChange={(e) => setDailyQuota(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
              />
              <p className="text-[11px] text-gray-500 mt-1">
                Default 5 emails/day prevents domain reputation harm and spam triggers.
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2.5 text-xs text-gray-200 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={autoFollowUp}
                  onChange={(e) => setAutoFollowUp(e.target.checked)}
                  className="rounded bg-[#171b24] border-[#262c3b] text-blue-500"
                />
                <span>Enable Automated Follow-up Scheduling (+3d / +7d)</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-gray-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={circuitBreakerOnReply}
                  onChange={(e) => setCircuitBreakerOnReply(e.target.checked)}
                  className="rounded bg-[#171b24] border-[#262c3b] text-blue-500"
                />
                <span>Halt Follow-ups Automatically on Any Inbound Reply (Circuit Breaker)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Studio & Executive Profile */}
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white border-b border-[#212631] pb-3">
            <User size={16} className="text-blue-400" /> Studio Positioning & Sender Identity
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Developer Name</label>
              <input
                type="text"
                required
                value={developerName}
                onChange={(e) => setDeveloperName(e.target.value)}
                className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Studio / Brand Name</label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Public Sender Email</label>
            <input
              type="email"
              required
              value={publicEmail}
              onChange={(e) => setPublicEmail(e.target.value)}
              className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Core Positioning Statement</label>
            <input
              type="text"
              required
              value={corePositioning}
              onChange={(e) => setCorePositioning(e.target.value)}
              className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Supporting Statement</label>
            <textarea
              required
              rows={3}
              value={supportingPositioning}
              onChange={(e) => setSupportingPositioning(e.target.value)}
              className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Saving Configuration...
              </>
            ) : (
              <>
                <Save size={14} /> Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

