'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Sparkles,
  Send,
  MessageSquare,
  FileText,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  Compass,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  Building,
  RefreshCw
} from 'lucide-react';
import { api, DashboardOverview, Lead } from '@/lib/api';

export default function OverviewPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) return;
    setLoading(true);
    try {
      const [ov, leadsRes] = await Promise.all([
        api.getDashboardOverview(),
        api.searchLeads({ size: 5, sortBy: 'updatedAt', direction: 'desc' })
      ]);
      setOverview(ov);
      setRecentLeads(leadsRes.content || []);
    } catch (e) {
      console.error('Failed to load dashboard metrics', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Positioning */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-gradient-to-r from-[#141824] via-[#11141c] to-[#0d1017] border border-[#232938]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold">Executive Command Center</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Business Development & Sales Engine</h1>
          <p className="text-sm text-gray-400 mt-1 max-w-2xl">
            Autonomous multi-source lead discovery, transparent AI qualification, policy-enforced outreach, and rate-card backed quotation proposals.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/discovery"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium transition-colors shadow-lg shadow-blue-600/20"
          >
            <Compass size={14} />
            <span>Discover Leads</span>
          </Link>
          <Link
            href="/quotations"
            className="flex items-center gap-2 px-4 py-2 bg-[#1b202c] hover:bg-[#252c3d] border border-[#2d3548] text-gray-200 rounded-lg text-xs font-medium transition-colors"
          >
            <FileText size={14} />
            <span>New Quotation</span>
          </Link>
          <button
            onClick={loadData}
            className="p-2 bg-[#1b202c] hover:bg-[#252c3d] border border-[#2d3548] text-gray-300 rounded-lg transition-colors"
            title="Refresh metrics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Leads */}
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Discovered Leads</span>
            <Users size={18} className="text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white">{overview?.totalLeads ?? 0}</div>
          <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
            <span className="text-emerald-400 font-medium">{overview?.qualifiedLeads ?? 0} qualified</span>
            <span>•</span>
            <span className="text-amber-400 font-medium">{overview?.highPriorityLeads ?? 0} high priority</span>
          </div>
        </div>

        {/* Outreach Sent */}
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Outreach Sent</span>
            <Send size={18} className="text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white">{overview?.outreachSent ?? 0}</div>
          <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
            <span className="text-blue-400 font-medium">{overview?.repliesReceived ?? 0} responses</span>
            <span>•</span>
            <span className="text-emerald-400 font-medium">{overview?.interestedProspects ?? 0} interested</span>
          </div>
        </div>

        {/* Pipeline Value */}
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Pipeline Opportunity</span>
            <TrendingUp size={18} className="text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            ${(overview?.estimatedPipelineValue ?? 0).toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            <span>{overview?.activeQuotations ?? 0} active commercial proposals</span>
          </div>
        </div>

        {/* Won Revenue */}
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Won Revenue</span>
            <DollarSign size={18} className="text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            ${(overview?.wonRevenue ?? 0).toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            <span>{overview?.wonOpportunities ?? 0} confirmed client engagements</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Pipeline Funnel + Recent Prospect Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Conversion Stage Breakdown */}
        <div className="card-elevated p-6 lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-200">Pipeline Funnel</h2>
              <span className="text-xs text-blue-400 font-mono">Real DB Records</span>
            </div>
            <p className="text-xs text-gray-400 mb-5">
              Live prospect progression across verified commercial milestones.
            </p>

            <div className="space-y-3">
              {[
                { stage: 'NEW', label: 'Discovered Prospects', count: overview?.statusDistribution?.['NEW'] ?? 0, color: 'bg-gray-500' },
                { stage: 'QUALIFIED', label: 'AI Qualified', count: overview?.statusDistribution?.['QUALIFIED'] ?? 0, color: 'bg-blue-500' },
                { stage: 'CONTACTED', label: 'Outreach Contacted', count: overview?.statusDistribution?.['CONTACTED'] ?? 0, color: 'bg-indigo-500' },
                { stage: 'INTERESTED', label: 'Interested Leads', count: overview?.statusDistribution?.['INTERESTED'] ?? 0, color: 'bg-purple-500' },
                { stage: 'QUOTATION_SENT', label: 'Proposal Sent', count: overview?.statusDistribution?.['QUOTATION_SENT'] ?? 0, color: 'bg-amber-500' },
                { stage: 'WON', label: 'Won Engagements', count: overview?.statusDistribution?.['WON'] ?? 0, color: 'bg-emerald-500' },
              ].map((st) => (
                <div key={st.stage} className="flex items-center justify-between text-xs py-1.5 border-b border-[#1f2430]">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${st.color}`} />
                    <span className="text-gray-300 font-medium">{st.label}</span>
                  </div>
                  <span className="font-mono font-bold text-white">{st.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1f2430] flex items-center justify-between text-xs">
            <span className="text-gray-400">Total System Prospects:</span>
            <span className="font-mono font-bold text-white">{overview?.totalLeads ?? 0}</span>
          </div>
        </div>

        {/* Priority Prospect Queue Table */}
        <div className="card-elevated p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-200">Recent Prospect Activity</h2>
              <p className="text-xs text-gray-400 mt-0.5">Enriched businesses with verified observations and qualification scores.</p>
            </div>
            <Link href="/leads" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium">
              <span>View All</span>
              <ArrowUpRight size={13} />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="py-12 text-center text-gray-500 text-xs">
              No prospects discovered yet. Run a discovery campaign or import CSV to get started.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#212631] text-gray-400 font-mono text-[11px] uppercase">
                    <th className="pb-3 font-semibold">Business</th>
                    <th className="pb-3 font-semibold">Industry</th>
                    <th className="pb-3 font-semibold">Score / Priority</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1b202c]">
                  {recentLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#151922] transition-colors">
                      <td className="py-3">
                        <div className="font-medium text-white truncate max-w-[180px]">{lead.businessName}</div>
                        <div className="text-[11px] text-gray-400 truncate max-w-[180px]">{lead.website || lead.primaryEmail || 'No website'}</div>
                      </td>
                      <td className="py-3 text-gray-300">{lead.industry || 'General'}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            lead.qualificationPriority === 'HIGH' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                            lead.qualificationPriority === 'MEDIUM' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                            'bg-gray-700/30 text-gray-400 border border-gray-600/30'
                          }`}>
                            {lead.qualificationPriority}
                          </span>
                          <span className="font-mono text-gray-400 text-[11px]">{lead.qualificationScore}/100</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-blue-950/40 text-blue-300 border border-blue-800/30">
                          {lead.leadStatus}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/leads/${lead.id}`}
                          className="px-2.5 py-1 bg-[#1e2433] hover:bg-blue-600 hover:text-white rounded text-[11px] font-medium text-gray-300 transition-colors inline-block"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

