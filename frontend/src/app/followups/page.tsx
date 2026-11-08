'use client';

import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, PauseCircle, AlertTriangle, ShieldCheck, RefreshCw, XCircle } from 'lucide-react';
import { api, FollowUpJob } from '@/lib/api';

export default function FollowUpsPage() {
  const [jobs, setJobs] = useState<FollowUpJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const data = await api.getFollowUps();
      setJobs(data || []);
    } catch (err) {
      console.error('Failed to load follow-up jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (!confirm('Are you sure you want to cancel this automated follow-up?')) return;
    try {
      const updated = await api.cancelFollowUp(id);
      setJobs(jobs.map((j) => (j.id === id ? updated : j)));
      alert('Follow-up job successfully cancelled.');
    } catch (err: any) {
      alert(`Cancel failed: ${err.message}`);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Clock className="text-blue-400" size={20} /> Follow-up Sequence Engine
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Carefully staggered follow-up schedules. Automatically aborted the instant a prospect responds or opts out.
          </p>
        </div>

        <button
          onClick={loadJobs}
          className="px-3.5 py-2 bg-[#171b24] hover:bg-[#1f2430] border border-[#2d3446] text-xs font-medium text-gray-300 rounded-lg flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw size={14} /> Refresh Queue
        </button>
      </div>

      {/* Policy Rules Banner */}
      <div className="bg-[#11141a] border border-[#212631] rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="space-y-1">
          <div className="font-semibold text-white flex items-center gap-1.5">
            <Clock size={14} className="text-blue-400" /> Stagger Schedule
          </div>
          <p className="text-gray-400 text-[11px] leading-relaxed">
            Follow-up #1 scheduled +3 days post-outreach. Follow-up #2 scheduled +7 days later. Maximum 2 follow-ups.
          </p>
        </div>
        <div className="space-y-1">
          <div className="font-semibold text-white flex items-center gap-1.5">
            <PauseCircle size={14} className="text-amber-400" /> Automated Circuit Breaker
          </div>
          <p className="text-gray-400 text-[11px] leading-relaxed">
            Any incoming reply immediately pauses all subsequent follow-ups for that thread.
          </p>
        </div>
        <div className="space-y-1">
          <div className="font-semibold text-white flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" /> Zero Over-Emailing
          </div>
          <p className="text-gray-400 text-[11px] leading-relaxed">
            Respects daily limit (5 emails max) and suppresses all unsubscribes permanently.
          </p>
        </div>
      </div>

      {/* Jobs List */}
      <div className="bg-[#11141a] border border-[#212631] rounded-xl overflow-hidden">
        <div className="p-4 bg-[#171b24] text-xs font-semibold text-gray-300 flex justify-between items-center">
          <span>Scheduled Follow-up Queue ({jobs.length})</span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-xs text-gray-500">Loading follow-up queue...</div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">
            No active follow-up jobs in the pipeline. Follow-up tasks are automatically queued when an outreach email is dispatched.
          </div>
        ) : (
          <div className="divide-y divide-[#212631]">
            {jobs.map((job) => (
              <div key={job.id} className="p-4 flex items-center justify-between text-xs hover:bg-[#151921] transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">Sequence #{job.followUpNumber}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                        job.status === 'SENT'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                          : job.status === 'SCHEDULED'
                          ? 'bg-blue-950/60 text-blue-400 border border-blue-800'
                          : job.status === 'PAUSED'
                          ? 'bg-amber-950/60 text-amber-400 border border-amber-800'
                          : 'bg-gray-800 text-gray-400 border border-gray-700'
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Scheduled for:{' '}
                    <span className="text-gray-200 font-medium">
                      {new Date(job.scheduledFor).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div>
                  {job.status === 'SCHEDULED' && (
                    <button
                      onClick={() => handleCancel(job.id)}
                      className="px-3 py-1 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800 text-xs font-medium rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <XCircle size={13} /> Cancel Job
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

