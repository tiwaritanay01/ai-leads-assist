'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Award,
  ChevronRight,
  Filter,
  CheckCircle2,
  Clock,
  Layers,
  Search,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { api, Lead } from '@/lib/api';

export default function QualificationPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    try {
      setLoading(true);
      const res = await api.searchLeads({ size: 100 });
      setLeads(res.content || []);
    } catch (err) {
      console.error('Failed to load leads:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQualifyAll = async () => {
    try {
      setEvaluating(true);
      const unranked = leads.filter((l) => l.qualificationScore === 0);
      for (const lead of unranked) {
        await api.qualifyLead(lead.id);
      }
      await loadLeads();
      alert(`Evaluated ${unranked.length} pending leads with the 100-point AI model.`);
    } catch (err: any) {
      alert(`Batch qualification failed: ${err.message}`);
    } finally {
      setEvaluating(false);
    }
  };

  const filteredLeads = leads.filter((l) => {
    if (priorityFilter === 'ALL') return true;
    return l.qualificationPriority === priorityFilter;
  });

  const highCount = leads.filter((l) => l.qualificationPriority === 'HIGH').length;
  const medCount = leads.filter((l) => l.qualificationPriority === 'MEDIUM').length;
  const lowCount = leads.filter((l) => l.qualificationPriority === 'LOW').length;
  const unrankedCount = leads.filter((l) => l.qualificationScore === 0).length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="text-purple-400" size={20} /> AI Qualification Priority Queue
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Transparent 100-point evaluation model factoring service match, opportunity clarity, and maturity.
          </p>
        </div>

        <button
          onClick={handleQualifyAll}
          disabled={evaluating || unrankedCount === 0}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-lg shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
        >
          <Cpu size={14} />
          {evaluating ? 'Evaluating Pipeline...' : `Qualify Unranked Leads (${unrankedCount})`}
        </button>
      </div>

      {/* Model Rules Banner */}
      <div className="bg-[#11141a] border border-[#212631] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        <div className="border-r border-[#212631] pr-3">
          <span className="text-gray-500 block font-mono text-[10px]">CRITERION 1</span>
          <span className="font-semibold text-white">Service Match</span>
          <span className="text-blue-400 block font-mono font-bold">30%</span>
        </div>
        <div className="border-r border-[#212631] pr-3">
          <span className="text-gray-500 block font-mono text-[10px]">CRITERION 2</span>
          <span className="font-semibold text-white">Opportunity Clarity</span>
          <span className="text-blue-400 block font-mono font-bold">25%</span>
        </div>
        <div className="border-r border-[#212631] pr-3">
          <span className="text-gray-500 block font-mono text-[10px]">CRITERION 3</span>
          <span className="font-semibold text-white">Industry Relevance</span>
          <span className="text-blue-400 block font-mono font-bold">15%</span>
        </div>
        <div className="border-r border-[#212631] pr-3">
          <span className="text-gray-500 block font-mono text-[10px]">CRITERION 4</span>
          <span className="font-semibold text-white">Business Maturity</span>
          <span className="text-blue-400 block font-mono font-bold">15%</span>
        </div>
        <div>
          <span className="text-gray-500 block font-mono text-[10px]">CRITERION 5</span>
          <span className="font-semibold text-white">Contact Quality</span>
          <span className="text-blue-400 block font-mono font-bold">15%</span>
        </div>
      </div>

      {/* Priority Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#212631] pb-3 text-xs">
        <button
          onClick={() => setPriorityFilter('ALL')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
            priorityFilter === 'ALL'
              ? 'bg-blue-600 text-white font-semibold'
              : 'text-gray-400 hover:text-white bg-[#11141a]'
          }`}
        >
          All Opportunities ({leads.length})
        </button>
        <button
          onClick={() => setPriorityFilter('HIGH')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
            priorityFilter === 'HIGH'
              ? 'bg-emerald-600 text-white font-semibold'
              : 'text-gray-400 hover:text-white bg-[#11141a]'
          }`}
        >
          High Priority ({highCount})
        </button>
        <button
          onClick={() => setPriorityFilter('MEDIUM')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
            priorityFilter === 'MEDIUM'
              ? 'bg-amber-600 text-white font-semibold'
              : 'text-gray-400 hover:text-white bg-[#11141a]'
          }`}
        >
          Medium Priority ({medCount})
        </button>
        <button
          onClick={() => setPriorityFilter('LOW')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
            priorityFilter === 'LOW'
              ? 'bg-gray-700 text-white font-semibold'
              : 'text-gray-400 hover:text-white bg-[#11141a]'
          }`}
        >
          Low Priority ({lowCount})
        </button>
      </div>

      {/* Leads List */}
      {loading ? (
        <div className="py-20 text-center text-xs text-gray-500">Loading qualification queue...</div>
      ) : filteredLeads.length === 0 ? (
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-12 text-center text-xs text-gray-400">
          No leads matching this priority filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="bg-[#11141a] border border-[#212631] hover:border-[#303848] rounded-xl p-5 flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                      lead.qualificationPriority === 'HIGH'
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                        : lead.qualificationPriority === 'MEDIUM'
                        ? 'bg-amber-950/60 text-amber-400 border border-amber-800'
                        : 'bg-gray-800 text-gray-400 border border-gray-700'
                    }`}
                  >
                    {lead.qualificationPriority} PRIORITY
                  </span>
                  <span className="text-lg font-mono font-bold text-white">
                    {lead.qualificationScore}<span className="text-xs text-gray-500">/100</span>
                  </span>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
                  {lead.businessName}
                </h3>
                <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                  {lead.businessDescription || 'Technical observations pending crawler enrichment.'}
                </p>

                <div className="mt-4 pt-3 border-t border-[#212631] space-y-1.5 text-[11px] text-gray-400">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Service:</span>
                    <span className="font-medium text-gray-200 truncate max-w-[180px]">
                      {lead.suggestedService || 'Full-Stack Development'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Est. Pipeline:</span>
                    <span className="font-mono text-emerald-400 font-semibold">
                      ₹{lead.estimatedPipelineValue?.toLocaleString() || '0'}
                    </span>
                  </div>
                  {lead.scoreOverridden && (
                    <div className="flex justify-between text-purple-300">
                      <span>Human Review:</span>
                      <span className="font-mono text-[10px]">Overridden</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#212631] flex items-center justify-between">
                <span className="text-[10px] font-mono text-gray-500">{lead.source}</span>
                <Link
                  href={`/leads/${lead.id}`}
                  className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 font-semibold"
                >
                  Inspect Dossier <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

