'use client';

import React, { useState, useEffect } from 'react';
import {
  Compass,
  UploadCloud,
  FileSpreadsheet,
  Play,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowRight,
  Filter,
  Layers
} from 'lucide-react';
import { api, DiscoveryCampaign } from '@/lib/api';

export default function DiscoveryPage() {
  const [campaigns, setCampaigns] = useState<DiscoveryCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [showWizard, setShowWizard] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: 'India — Small Businesses Requiring Website Modernization',
    targetIndustry: 'Healthcare & Diagnostics',
    geographicTarget: 'India',
    serviceOffered: 'Full-stack web development',
    searchKeywords: 'diagnostics pathology clinics patient portal',
    maxResults: 6,
  });

  // CSV Import State
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvUploading, setCsvUploading] = useState(false);
  const [csvResult, setCsvResult] = useState<any | null>(null);

  const loadCampaigns = async () => {
    try {
      const data = await api.listDiscoveryCampaigns();
      setCampaigns(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleRunCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    try {
      await api.runDiscoveryCampaign(formData);
      setShowWizard(false);
      await loadCampaigns();
    } catch (err: any) {
      alert(`Discovery failed: ${err.message}`);
    } finally {
      setRunning(false);
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) return;
    setCsvUploading(true);
    setCsvResult(null);
    try {
      const res = await api.uploadCsv(csvFile);
      setCsvResult(res);
      setCsvFile(null);
      await loadCampaigns();
    } catch (err: any) {
      alert(`CSV Upload failed: ${err.message}`);
    } finally {
      setCsvUploading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Compass className="text-blue-400" size={22} />
            <span>Multi-Source Lead Discovery</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Search API adapters, public business directories, and verified CSV ingestion.
          </p>
        </div>

        <button
          onClick={() => setShowWizard(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-500/20 transition-colors"
        >
          <Play size={14} />
          <span>Launch Discovery Campaign</span>
        </button>
      </div>

      {/* Discovery Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Automated Discovery Card */}
        <div className="card-elevated p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-blue-400 font-semibold mb-2">
              <Sparkles size={14} />
              <span>Channel 1: Automated Search Engine Adapter</span>
            </div>
            <h2 className="text-base font-bold text-white mb-1">Targeted Search API Discovery</h2>
            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              Executes autonomous search queries across public business directories and search indexes, collecting company URLs, contact channels, and technical signals.
            </p>
            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                <span>Respects robots.txt and official API rate limits</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                <span>Automatic duplicate detection against CRM</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                <span>Queues prospects immediately for website enrichment</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1f2430]">
            <button
              onClick={() => setShowWizard(true)}
              className="w-full py-2 bg-[#1b202c] hover:bg-[#252c3d] border border-[#2d3548] text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2"
            >
              <span>Configure & Run Search Discovery</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* CSV Import Card */}
        <div className="card-elevated p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-indigo-400 font-semibold mb-2">
              <FileSpreadsheet size={14} />
              <span>Channel 2: Bulk CSV File Ingestion</span>
            </div>
            <h2 className="text-base font-bold text-white mb-1">Upload Prospect List (CSV)</h2>
            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              Import existing prospect lists. Automatically maps columns (<code className="text-gray-300 font-mono">company</code>, <code className="text-gray-300 font-mono">website</code>, <code className="text-gray-300 font-mono">email</code>, <code className="text-gray-300 font-mono">phone</code>).
            </p>

            <div className="border-2 border-dashed border-[#262c3d] hover:border-blue-500/50 rounded-lg p-5 text-center transition-colors">
              <UploadCloud size={28} className="mx-auto text-gray-400 mb-2" />
              <input
                type="file"
                accept=".csv"
                id="csvInput"
                className="hidden"
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
              />
              <label htmlFor="csvInput" className="cursor-pointer text-xs font-medium text-blue-400 hover:text-blue-300 block">
                {csvFile ? csvFile.name : 'Choose CSV file or drag and drop'}
              </label>
              <p className="text-[10px] text-gray-500 mt-1">UTF-8 formatted CSV up to 10MB</p>
            </div>

            {csvResult && (
              <div className="mt-3 p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-lg text-xs text-emerald-300">
                Imported {csvResult.importedCount} new leads ({csvResult.duplicateCount} duplicates skipped, {csvResult.errorCount} errors).
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#1f2430]">
            <button
              onClick={handleCsvUpload}
              disabled={!csvFile || csvUploading}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2"
            >
              <span>{csvUploading ? 'Parsing & Ingesting...' : 'Upload & Ingest Leads'}</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Discovery History */}
      <div className="card-elevated p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-200 mb-4">Discovery Campaign History</h2>

        {campaigns.length === 0 ? (
          <div className="py-10 text-center text-gray-500 text-xs">
            No discovery campaigns launched yet. Click "Launch Discovery Campaign" above to begin.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#212631] text-gray-400 font-mono text-[11px] uppercase">
                  <th className="pb-3 font-semibold">Campaign Name</th>
                  <th className="pb-3 font-semibold">Target Industry</th>
                  <th className="pb-3 font-semibold">Geographic Target</th>
                  <th className="pb-3 font-semibold">Service Offered</th>
                  <th className="pb-3 font-semibold">Leads Found</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b202c]">
                {campaigns.map((camp) => (
                  <tr key={camp.id} className="hover:bg-[#151922] transition-colors">
                    <td className="py-3 font-medium text-white">{camp.name}</td>
                    <td className="py-3 text-gray-300">{camp.targetIndustry}</td>
                    <td className="py-3 text-gray-300">{camp.geographicTarget}</td>
                    <td className="py-3 text-gray-400">{camp.serviceOffered}</td>
                    <td className="py-3 font-mono font-bold text-emerald-400">{camp.leadsFound}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {camp.status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500 text-[11px]">
                      {new Date(camp.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Campaign Wizard Modal */}
      {showWizard && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#2b3242] rounded-xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#212631] mb-4">
              <div className="flex items-center gap-2">
                <Compass className="text-blue-400" size={18} />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">New Lead Discovery Campaign</h3>
              </div>
              <button onClick={() => setShowWizard(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleRunCampaign} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Campaign Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Target Industry</label>
                  <input
                    type="text"
                    required
                    value={formData.targetIndustry}
                    onChange={(e) => setFormData({ ...formData, targetIndustry: e.target.value })}
                    className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Geographic Target</label>
                  <input
                    type="text"
                    required
                    value={formData.geographicTarget}
                    onChange={(e) => setFormData({ ...formData, geographicTarget: e.target.value })}
                    className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Service Being Offered</label>
                <select
                  value={formData.serviceOffered}
                  onChange={(e) => setFormData({ ...formData, serviceOffered: e.target.value })}
                  className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Full-stack web development">Full-stack web development</option>
                  <option value="SaaS product development">SaaS product development</option>
                  <option value="Backend and API engineering">Backend and API engineering</option>
                  <option value="AI and automation">AI and automation</option>
                  <option value="Data analytics">Data analytics</option>
                  <option value="Business automation">Business automation</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Search Keywords</label>
                <input
                  type="text"
                  value={formData.searchKeywords}
                  onChange={(e) => setFormData({ ...formData, searchKeywords: e.target.value })}
                  className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Max Prospects</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={formData.maxResults}
                  onChange={(e) => setFormData({ ...formData, maxResults: parseInt(e.target.value) || 5 })}
                  className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#212631]">
                <button
                  type="button"
                  onClick={() => setShowWizard(false)}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={running}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium rounded-lg flex items-center gap-1.5"
                >
                  <span>{running ? 'Discovering...' : 'Start Discovery'}</span>
                  <Play size={13} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

