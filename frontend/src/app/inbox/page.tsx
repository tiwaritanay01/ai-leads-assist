'use client';

import React, { useState, useEffect } from 'react';
import {
  Inbox,
  Sparkles,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Copy,
  Plus,
  RefreshCw,
  Clock,
  Layers,
  ChevronRight,
  ShieldCheck,
  Tag
} from 'lucide-react';
import { api, InboxThread } from '@/lib/api';

const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  INTERESTED: { bg: 'bg-emerald-950/60', text: 'text-emerald-400', border: 'border-emerald-800' },
  MEETING_REQUEST: { bg: 'bg-emerald-950/60', text: 'text-emerald-300', border: 'border-emerald-700' },
  PRICE_QUERY: { bg: 'bg-blue-950/60', text: 'text-blue-400', border: 'border-blue-800' },
  TECHNICAL_QUESTION: { bg: 'bg-purple-950/60', text: 'text-purple-400', border: 'border-purple-800' },
  NOT_INTERESTED: { bg: 'bg-gray-800', text: 'text-gray-400', border: 'border-gray-700' },
  OUT_OF_OFFICE: { bg: 'bg-amber-950/60', text: 'text-amber-400', border: 'border-amber-800' },
  UNSUBSCRIBE: { bg: 'bg-red-950/60', text: 'text-red-400', border: 'border-red-800' },
  NEUTRAL: { bg: 'bg-gray-800', text: 'text-gray-300', border: 'border-gray-700' }
};

export default function InboxPage() {
  const [threads, setThreads] = useState<InboxThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<InboxThread | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [simulating, setSimulating] = useState(false);

  // Simulation Form
  const [simSender, setSimSender] = useState('cto@healthscale.io');
  const [simSubject, setSimSubject] = useState('Re: Custom EHR & Telehealth Architecture');
  const [simContent, setSimContent] = useState(
    'Thanks Tanay. We are looking to rebuild our FHIR compliance data ingestion pipeline next quarter. Can you share past case studies and pricing?'
  );

  useEffect(() => {
    loadThreads();
  }, []);

  const loadThreads = async () => {
    try {
      setLoading(true);
      const data = await api.getInboxThreads();
      setThreads(data || []);
      if (data && data.length > 0 && !selectedThread) {
        setSelectedThread(data[0]);
      }
    } catch (err) {
      console.error('Failed to load inbox threads:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSimulating(true);
      const created = await api.simulateReply({
        senderEmail: simSender,
        subject: simSubject,
        content: simContent
      });
      setThreads([created, ...threads]);
      setSelectedThread(created);
      setShowSimulateModal(false);
      alert(`Reply classified as "${created.aiCategory}" (${(created.confidence * 100).toFixed(0)}% confidence). Follow-up paused.`);
    } catch (err: any) {
      alert(`Simulation failed: ${err.message}`);
    } finally {
      setSimulating(false);
    }
  };

  const handleMarkRead = async (id: number) => {
    try {
      const updated = await api.markThreadRead(id);
      setThreads(threads.map((t) => (t.id === id ? updated : t)));
      if (selectedThread?.id === id) {
        setSelectedThread(updated);
      }
    } catch (err) {
      console.error('Mark read failed:', err);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Suggested response copied to clipboard!');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Inbox className="text-blue-400" size={20} /> Inbox Response Intelligence
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Real-time sentiment & intent classification. Automatically halts automated follow-ups upon client reply.
          </p>
        </div>

        <button
          onClick={() => setShowSimulateModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
        >
          <Sparkles size={16} /> Simulate Prospect Reply
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-gray-500">Loading inbox intelligence...</div>
      ) : threads.length === 0 ? (
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-12 text-center text-xs text-gray-400">
          No inbound communications logged yet. You can use "Simulate Prospect Reply" to test the AI classification engine.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[550px]">
          {/* Thread List */}
          <div className="lg:col-span-5 bg-[#11141a] border border-[#212631] rounded-xl divide-y divide-[#212631] overflow-hidden flex flex-col">
            <div className="p-3 bg-[#171b24] text-xs font-semibold text-gray-300 flex justify-between items-center">
              <span>Inbox Threads ({threads.length})</span>
              <button onClick={loadThreads} className="text-gray-400 hover:text-white">
                <RefreshCw size={13} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-[#212631]">
              {threads.map((thread) => {
                const style = CATEGORY_STYLES[thread.aiCategory] || CATEGORY_STYLES.NEUTRAL;
                const isSelected = selectedThread?.id === thread.id;
                return (
                  <div
                    key={thread.id}
                    onClick={() => {
                      setSelectedThread(thread);
                      if (!thread.isRead) handleMarkRead(thread.id);
                    }}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#1b202c]' : 'hover:bg-[#151921]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-white truncate max-w-[200px]">
                        {thread.senderEmail}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${style.bg} ${style.text} ${style.border}`}
                      >
                        {thread.aiCategory}
                      </span>
                    </div>

                    <div className="text-xs font-medium text-gray-300 truncate">{thread.subject}</div>
                    <div className="text-[11px] text-gray-500 line-clamp-1 mt-1">
                      {thread.snippet || 'No message preview'}
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-gray-500">
                      <span>{(thread.confidence * 100).toFixed(0)}% AI Confidence</span>
                      <span>{new Date(thread.lastMessageTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Thread Detail & AI Response Engine */}
          <div className="lg:col-span-7 bg-[#11141a] border border-[#212631] rounded-xl p-6 flex flex-col justify-between space-y-6">
            {selectedThread ? (
              <div className="space-y-6">
                {/* Header */}
                <div className="border-b border-[#212631] pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400">
                      From: <span className="font-semibold text-white">{selectedThread.senderEmail}</span>
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded text-xs font-mono font-semibold border ${
                        (CATEGORY_STYLES[selectedThread.aiCategory] || CATEGORY_STYLES.NEUTRAL).bg
                      } ${(CATEGORY_STYLES[selectedThread.aiCategory] || CATEGORY_STYLES.NEUTRAL).text} ${
                        (CATEGORY_STYLES[selectedThread.aiCategory] || CATEGORY_STYLES.NEUTRAL).border
                      }`}
                    >
                      {selectedThread.aiCategory} ({(selectedThread.confidence * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white">{selectedThread.subject}</h2>
                </div>

                {/* Message Snippet */}
                <div className="bg-[#171b24] p-4 rounded-xl border border-[#262c3b] text-xs text-gray-200 leading-relaxed">
                  <p className="whitespace-pre-wrap">{selectedThread.snippet}</p>
                </div>

                {/* AI Reasoning Card */}
                {selectedThread.aiReasoning && (
                  <div className="bg-[#121620] border border-blue-900/40 p-4 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-400">
                      <Sparkles size={14} /> AI Intent Analysis
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">{selectedThread.aiReasoning}</p>
                  </div>
                )}

                {/* Suggested Reply Draft */}
                {selectedThread.suggestedReplyDraft && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-300">AI Recommended Response</span>
                      <button
                        onClick={() => handleCopy(selectedThread.suggestedReplyDraft!)}
                        className="px-2.5 py-1 bg-[#171b24] hover:bg-[#1f2430] border border-[#262c3b] text-xs text-gray-300 rounded flex items-center gap-1"
                      >
                        <Copy size={12} /> Copy Draft
                      </button>
                    </div>
                    <div className="bg-[#0e1117] p-4 rounded-xl border border-[#212631] text-xs font-mono text-gray-200 whitespace-pre-wrap leading-relaxed">
                      {selectedThread.suggestedReplyDraft}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-gray-500">
                Select a thread to view AI analysis and reply recommendations.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Simulate Modal */}
      {showSimulateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#212631] rounded-2xl p-6 max-w-lg w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Simulate Inbound Prospect Reply</h3>
            <p className="text-xs text-gray-400 mb-4">
              Test how the AI assistant parses intent, selects categories, pauses follow-up sequences, and crafts replies.
            </p>

            <form onSubmit={handleSimulate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Sender Email</label>
                <input
                  type="email"
                  required
                  value={simSender}
                  onChange={(e) => setSimSender(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={simSubject}
                  onChange={(e) => setSimSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Incoming Message Body</label>
                <textarea
                  required
                  rows={4}
                  value={simContent}
                  onChange={(e) => setSimContent(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSimulateModal(false)}
                  className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={simulating}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  {simulating ? 'Classifying...' : 'Classify Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

