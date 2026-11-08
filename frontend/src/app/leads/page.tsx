'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Search,
  Filter,
  Download,
  Plus,
  Sparkles,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Send,
  Trash2,
  RefreshCw,
  FileText
} from 'lucide-react';
import { api, Lead } from '@/lib/api';

const STATUS_OPTIONS = [
  'ALL',
  'NEW',
  'QUALIFIED',
  'CONTACTED',
  'RESPONDED',
  'INTERESTED',
  'NEGOTIATION',
  'QUOTATION_SENT',
  'WON',
  'LOST',
  'UNQUALIFIED',
];

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // New lead form
  const [newLead, setNewLead] = useState({
    businessName: '',
    website: '',
    industry: '',
    primaryEmail: '',
    primaryPhone: '',
    city: '',
    suggestedService: 'Full-stack web development',
  });

  const loadLeads = async () => {
    setLoading(true);
    try {
      const res = await api.searchLeads({
        page,
        size: 15,
        status: status !== 'ALL' ? status : undefined,
        priority: priority !== 'ALL' ? priority : undefined,
        search: search.trim() || undefined,
        sortBy: 'updatedAt',
        direction: 'desc'
      });
      setLeads(res.content || []);
      setTotalElements(res.totalElements || 0);
      setTotalPages(res.totalPages || 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeads();
  }, [page, status, priority]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    loadLeads();
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createLead(newLead);
      setShowAddModal(false);
      setNewLead({
        businessName: '',
        website: '',
        industry: '',
        primaryEmail: '',
        primaryPhone: '',
        city: '',
        suggestedService: 'Full-stack web development',
      });
      await loadLeads();
    } catch (err: any) {
      alert(`Failed to create lead: ${err.message}`);
    }
  };

  const handleEnrich = async (id: number) => {
    try {
      await api.enrichLead(id);
      await loadLeads();
    } catch (err: any) {
      alert(`Enrichment failed: ${err.message}`);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this prospect?')) return;
    try {
      await api.deleteLead(id);
      await loadLeads();
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="text-blue-400" size={22} />
            <span>All Leads CRM</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Complete prospect directory with verified technical observations, qualification metrics, and sales lifecycle management.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="http://localhost:8080/api/v1/leads/export/csv"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 bg-[#1b202c] hover:bg-[#252c3d] border border-[#2d3548] text-gray-200 rounded-lg text-xs font-medium transition-colors"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </a>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-500/20 transition-colors"
          >
            <Plus size={14} />
            <span>Add Prospect</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card-elevated p-4 flex flex-col md:flex-row items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by business name, industry, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Filter size={13} />
            <span>Status:</span>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(0); }}
              className="bg-[#181c26] border border-[#262c3d] rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <span>Priority:</span>
            <select
              value={priority}
              onChange={(e) => { setPriority(e.target.value); setPage(0); }}
              className="bg-[#181c26] border border-[#262c3d] rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
            >
              <option value="ALL">ALL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="card-elevated overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-gray-400 text-xs flex items-center justify-center gap-2">
            <RefreshCw size={14} className="animate-spin" />
            <span>Loading CRM leads...</span>
          </div>
        ) : leads.length === 0 ? (
          <div className="py-16 text-center text-gray-500 text-xs">
            No leads found matching your filters. Try clearing your search or add a new prospect.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#212631] bg-[#11141a] text-gray-400 font-mono text-[11px] uppercase">
                  <th className="py-3 px-4 font-semibold">Business / Website</th>
                  <th className="py-3 px-4 font-semibold">Industry & City</th>
                  <th className="py-3 px-4 font-semibold">AI Qualification</th>
                  <th className="py-3 px-4 font-semibold">Stage Status</th>
                  <th className="py-3 px-4 font-semibold">Pipeline Value</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1b202c]">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#151922] transition-colors">
                    <td className="py-3.5 px-4">
                      <Link href={`/leads/${lead.id}`} className="font-semibold text-white hover:text-blue-400 transition-colors block">
                        {lead.businessName}
                      </Link>
                      {lead.website ? (
                        <a
                          href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-gray-400 hover:text-gray-300 flex items-center gap-1 mt-0.5"
                        >
                          <span>{lead.website.replace(/^https?:\/\//, '')}</span>
                          <ExternalLink size={10} />
                        </a>
                      ) : (
                        <span className="text-[11px] text-gray-500">{lead.primaryEmail || 'No contact url'}</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-gray-300 font-medium">{lead.industry || 'General'}</div>
                      <div className="text-[11px] text-gray-500">{lead.city || lead.country || 'India'}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          lead.qualificationPriority === 'HIGH' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                          lead.qualificationPriority === 'MEDIUM' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                          'bg-gray-700/30 text-gray-400 border border-gray-600/30'
                        }`}>
                          {lead.qualificationPriority}
                        </span>
                        <div className="w-16 bg-[#1f2433] rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full ${
                              lead.qualificationPriority === 'HIGH' ? 'bg-emerald-400' :
                              lead.qualificationPriority === 'MEDIUM' ? 'bg-amber-400' : 'bg-gray-500'
                            }`}
                            style={{ width: `${Math.min(100, Math.max(5, lead.qualificationScore))}%` }}
                          />
                        </div>
                        <span className="font-mono text-gray-400 text-[11px]">{lead.qualificationScore}</span>
                      </div>
                      {lead.scoreOverridden && (
                        <span className="text-[10px] text-purple-400 font-mono block mt-0.5">● Overridden</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] uppercase font-mono px-2.5 py-0.5 rounded font-semibold ${
                        lead.leadStatus === 'WON' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        lead.leadStatus === 'INTERESTED' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                        lead.leadStatus === 'QUOTATION_SENT' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                        lead.leadStatus === 'CONTACTED' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                        'bg-gray-800 text-gray-400 border border-gray-700'
                      }`}>
                        {lead.leadStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-medium text-gray-300">
                      ${(lead.estimatedPipelineValue || 0).toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {lead.website && (
                          <button
                            onClick={() => handleEnrich(lead.id)}
                            className="p-1.5 bg-[#1b202c] hover:bg-blue-600 hover:text-white text-gray-300 rounded transition-colors"
                            title="Enrich website & auto-qualify"
                          >
                            <Sparkles size={13} />
                          </button>
                        )}
                        <Link
                          href={`/leads/${lead.id}`}
                          className="px-2.5 py-1 bg-[#1e2433] hover:bg-blue-600 hover:text-white rounded text-[11px] font-medium text-gray-300 transition-colors"
                        >
                          Dossier
                        </Link>
                        <button
                          onClick={() => handleDelete(lead.id)}
                          className="p-1.5 hover:bg-red-950 text-gray-500 hover:text-red-400 rounded transition-colors"
                          title="Delete Lead"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="p-4 border-t border-[#212631] bg-[#11141a] flex items-center justify-between text-xs text-gray-400">
          <div>
            Showing <span className="font-semibold text-white">{leads.length}</span> of <span className="font-semibold text-white">{totalElements}</span> prospects
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="p-1.5 bg-[#181c26] border border-[#262c3d] rounded text-gray-300 disabled:opacity-40 hover:bg-[#222838]"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="font-mono text-xs">Page {page + 1} of {Math.max(1, totalPages)}</span>
            <button
              onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
              disabled={page >= totalPages - 1}
              className="p-1.5 bg-[#181c26] border border-[#262c3d] rounded text-gray-300 disabled:opacity-40 hover:bg-[#222838]"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#2b3242] rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#212631] mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Add New Prospect</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-gray-300 font-medium mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  value={newLead.businessName}
                  onChange={(e) => setNewLead({ ...newLead, businessName: e.target.value })}
                  className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-medium mb-1">Website URL</label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={newLead.website}
                  onChange={(e) => setNewLead({ ...newLead, website: e.target.value })}
                  className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Industry</label>
                  <input
                    type="text"
                    value={newLead.industry}
                    onChange={(e) => setNewLead({ ...newLead, industry: e.target.value })}
                    className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">City</label>
                  <input
                    type="text"
                    value={newLead.city}
                    onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
                    className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Primary Email</label>
                  <input
                    type="email"
                    value={newLead.primaryEmail}
                    onChange={(e) => setNewLead({ ...newLead, primaryEmail: e.target.value })}
                    className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-gray-300 font-medium mb-1">Primary Phone</label>
                  <input
                    type="tel"
                    value={newLead.primaryPhone}
                    onChange={(e) => setNewLead({ ...newLead, primaryPhone: e.target.value })}
                    className="w-full bg-[#181c26] border border-[#262c3d] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#212631]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg"
                >
                  Create Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

