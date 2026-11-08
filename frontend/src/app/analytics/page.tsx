'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Target,
  Send,
  CheckCircle2,
  PieChart,
  RefreshCw,
  Clock
} from 'lucide-react';
import { api, DashboardOverview } from '@/lib/api';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboardOverview();
      setOverview(data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-gray-500">Loading commercial analytics...</div>;
  }

  if (!overview) {
    return <div className="p-8 text-center text-xs text-gray-400">Failed to load analytics metrics.</div>;
  }

  const stages = [
    { label: 'Discovered', count: overview.totalLeads, color: 'bg-blue-600' },
    { label: 'Qualified', count: overview.qualifiedLeads, color: 'bg-indigo-600' },
    { label: 'Outreach Sent', count: overview.outreachSent, color: 'bg-purple-600' },
    { label: 'Replies Received', count: overview.repliesReceived, color: 'bg-amber-600' },
    { label: 'Interested', count: overview.interestedProspects, color: 'bg-emerald-600' },
    { label: 'Proposals Quoted', count: overview.activeQuotations, color: 'bg-cyan-600' },
    { label: 'Won Deals', count: overview.wonOpportunities, color: 'bg-emerald-500' }
  ];

  const maxStageCount = Math.max(...stages.map((s) => s.count), 1);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="text-blue-400" size={20} /> Commercial Pipeline Analytics
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Real database metrics only. Tracks end-to-end conversion efficiency from cold discovery to signed deals.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="px-3.5 py-2 bg-[#171b24] hover:bg-[#1f2430] border border-[#2d3446] text-xs font-medium text-gray-300 rounded-lg flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw size={14} /> Refresh Metrics
        </button>
      </div>

      {/* Top Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-5">
          <span className="text-gray-500 block text-xs">Total Pipeline Value</span>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            ₹{overview.estimatedPipelineValue?.toLocaleString() || '0'}
          </div>
          <span className="text-[11px] text-blue-400 mt-2 block">Aggregated across all qualified leads</span>
        </div>

        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-5">
          <span className="text-gray-500 block text-xs">Closed Won Revenue</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
            ₹{overview.wonRevenue?.toLocaleString() || '0'}
          </div>
          <span className="text-[11px] text-emerald-400/80 mt-2 block">From accepted client quotations</span>
        </div>

        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-5">
          <span className="text-gray-500 block text-xs">Response Conversion</span>
          <div className="text-2xl font-bold font-mono text-blue-400 mt-1">
            {overview.outreachSent > 0
              ? `${((overview.repliesReceived / overview.outreachSent) * 100).toFixed(1)}%`
              : '0.0%'}
          </div>
          <span className="text-[11px] text-gray-400 mt-2 block">
            {overview.repliesReceived} replies on {overview.outreachSent} sent
          </span>
        </div>

        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-5">
          <span className="text-gray-500 block text-xs">Win Rate</span>
          <div className="text-2xl font-bold font-mono text-purple-400 mt-1">
            {overview.activeQuotations > 0
              ? `${((overview.wonOpportunities / overview.activeQuotations) * 100).toFixed(1)}%`
              : '0.0%'}
          </div>
          <span className="text-[11px] text-gray-400 mt-2 block">
            {overview.wonOpportunities} closed from {overview.activeQuotations} quoted
          </span>
        </div>
      </div>

      {/* Visual Pipeline Funnel */}
      <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-6">
        <div>
          <h2 className="text-sm font-semibold text-white">Conversion Funnel Progression</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Stage-by-stage volume and throughput across the prospecting lifecycle.
          </p>
        </div>

        <div className="space-y-4">
          {stages.map((st) => {
            const pct = Math.max((st.count / maxStageCount) * 100, 4);
            return (
              <div key={st.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-gray-200">{st.label}</span>
                  <span className="font-mono font-semibold text-white">{st.count} leads</span>
                </div>
                <div className="w-full bg-[#171b24] h-3 rounded-full overflow-hidden">
                  <div
                    className={`${st.color} h-full rounded-full transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Breakdown Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* CRM Status Distribution */}
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">Status Distribution</h2>
          <div className="divide-y divide-[#212631]">
            {Object.entries(overview.statusDistribution || {}).map(([st, count]) => (
              <div key={st} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-mono text-gray-400">{st}</span>
                <span className="font-mono font-bold text-white">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">AI Qualification Distribution</h2>
          <div className="divide-y divide-[#212631]">
            {Object.entries(overview.priorityDistribution || {}).map(([prio, count]) => (
              <div key={prio} className="py-2.5 flex items-center justify-between text-xs">
                <span
                  className={`font-mono font-semibold ${
                    prio === 'HIGH'
                      ? 'text-emerald-400'
                      : prio === 'MEDIUM'
                      ? 'text-amber-400'
                      : 'text-gray-400'
                  }`}
                >
                  {prio} PRIORITY
                </span>
                <span className="font-mono font-bold text-white">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

