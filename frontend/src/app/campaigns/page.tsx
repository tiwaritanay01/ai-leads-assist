'use client';

import React, { useState, useEffect } from 'react';
import { Target, Plus, Play, CheckCircle2, Clock, Users, ArrowUpRight, Loader2 } from 'lucide-react';
import { api, DiscoveryCampaign } from '@/lib/api';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<DiscoveryCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form
  const [name, setName] = useState('');
  const [targetIndustry, setTargetIndustry] = useState('Fintech');
  const [geographicTarget, setGeographicTarget] = useState('India');
  const [serviceOffered, setServiceOffered] = useState('Full-Stack Web & SaaS Application Engineering');
  const [maxResults, setMaxResults] = useState(15);
  const [searchKeywords, setSearchKeywords] = useState('Fintech payments KYC dashboard');

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const data = await api.listDiscoveryCampaigns();
      setCampaigns(data || []);
    } catch (err) {
      console.error('Failed to load campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const created = await api.runDiscoveryCampaign({
        name,
        targetIndustry,
        geographicTarget,
        serviceOffered,
        maxResults,
        searchKeywords
      });
      setCampaigns([created, ...campaigns]);
      setShowModal(false);
      setName('');
      alert(`Campaign "${created.name}" launched! Extracted ${created.leadsFound} qualified leads.`);
    } catch (err: any) {
      alert(`Failed to launch campaign: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Target className="text-blue-400" size={20} /> Discovery & Outreach Campaigns
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Target specific industries, geographies and service angles with automated prospecting workflows.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
        >
          <Plus size={16} /> New Campaign Wizard
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-gray-500">Loading campaign rosters...</div>
      ) : campaigns.length === 0 ? (
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-12 text-center">
          <Target className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-white">No Discovery Campaigns Yet</h3>
          <p className="text-xs text-gray-400 mt-1 mb-4">
            Create your first prospecting campaign to target specific verticals like Healthcare, Logistics, or EdTech.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg"
          >
            Launch Campaign
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {campaigns.map((camp) => (
            <div
              key={camp.id}
              className="bg-[#11141a] border border-[#212631] rounded-xl p-5 flex flex-col justify-between hover:border-[#2d3546] transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                      camp.status === 'COMPLETED'
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                        : 'bg-blue-950/60 text-blue-400 border border-blue-800'
                    }`}
                  >
                    {camp.status}
                  </span>
                  <span className="text-[11px] font-mono text-gray-500">
                    {new Date(camp.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white mb-1">{camp.name}</h3>
                <div className="text-xs text-gray-400 space-y-1 mt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Industry:</span>
                    <span className="text-gray-200 font-medium">{camp.targetIndustry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Target Region:</span>
                    <span className="text-gray-200 font-medium">{camp.geographicTarget}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Target Service:</span>
                    <span className="text-blue-300 font-medium truncate max-w-[180px]">{camp.serviceOffered}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#212631] flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-gray-300 font-mono">
                  <Users size={14} className="text-blue-400" />
                  <span className="font-bold text-white">{camp.leadsFound}</span> Leads Extracted
                </div>
                <span className="text-xs text-gray-500">Quota: {camp.maxResults} max</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Campaign Wizard Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#212631] rounded-2xl p-6 max-w-lg w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Launch New Prospecting Campaign</h3>
            <p className="text-xs text-gray-400 mb-4">
              Configure parameters to identify qualified B2B businesses needing custom engineering solutions.
            </p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Campaign Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Q4 Healthcare Automation Drive"
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Target Industry</label>
                  <select
                    value={targetIndustry}
                    onChange={(e) => setTargetIndustry(e.target.value)}
                    className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                  >
                    <option value="Fintech">Fintech & Banking</option>
                    <option value="Healthcare">Healthcare & Healthtech</option>
                    <option value="Logistics">Logistics & Supply Chain</option>
                    <option value="LegalTech">LegalTech & Compliance</option>
                    <option value="SaaS">B2B SaaS & Tech</option>
                    <option value="E-commerce">E-Commerce & Retail</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Target Geography</label>
                  <input
                    type="text"
                    required
                    value={geographicTarget}
                    onChange={(e) => setGeographicTarget(e.target.value)}
                    placeholder="e.g. India, USA, Global"
                    className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Primary Service Offered</label>
                <select
                  value={serviceOffered}
                  onChange={(e) => setServiceOffered(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                >
                  <option value="Full-Stack Web & SaaS Application Engineering">Full-Stack Web & SaaS Application Engineering</option>
                  <option value="Backend Systems, API Engineering & Distributed Architecture">Backend Systems & API Engineering</option>
                  <option value="AI-Powered Document Processing & Intelligent Automation">AI-Powered Document Processing & Automation</option>
                  <option value="Quantitative Research, Data Engineering & Analytics Tooling">Quantitative Research & Data Tooling</option>
                  <option value="MVP Design & Rapid Prototyping for Startups">MVP Design & Rapid Prototyping</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Search Keywords</label>
                <input
                  type="text"
                  value={searchKeywords}
                  onChange={(e) => setSearchKeywords(e.target.value)}
                  placeholder="e.g. payment gateway compliance KYC"
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Max Prospects to Discover</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={maxResults}
                  onChange={(e) => setMaxResults(parseInt(e.target.value, 10))}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Launching...
                    </>
                  ) : (
                    'Launch Campaign'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

