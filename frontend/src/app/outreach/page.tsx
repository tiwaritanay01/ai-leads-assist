'use client';

import React, { useState, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Copy,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Mail,
  AlertTriangle,
  Plus,
  RefreshCw,
  ExternalLink,
  Loader2,
  Trash2,
  Inbox
} from 'lucide-react';
import { api, EmailMessage, Lead } from '@/lib/api';

const PORTFOLIO_OPTIONS = [
  { id: 'aarogyaNow', name: 'AarogyaNow — Healthcare Architecture & Digital Records' },
  { id: 'ocr_Scanned_pdf', name: 'OCR Scanned PDF — Intelligent Document & Layout Parser' },
  { id: 'alpha_mining_IQC', name: 'Alpha Mining IQC — Quantitative Research & Pipeline Automation' },
  { id: 'WaterFlow_OS', name: 'WaterFlow OS — Distributed Telemetry & Real-Time Monitoring' }
];

export default function OutreachPage() {
  const [messages, setMessages] = useState<EmailMessage[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [sendingId, setSendingId] = useState<number | null>(null);

  // New Draft Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<number | ''>('');
  const [tone, setTone] = useState('problem-solver');
  const [portfolioProject, setPortfolioProject] = useState('aarogyaNow');

  // Suppression
  const [suppressEmail, setSuppressEmail] = useState('');
  const [suppressReason, setSuppressReason] = useState('Prospect Unsubscribed');
  const [showSuppressModal, setShowSuppressModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [allMsgs, leadRes] = await Promise.all([
        api.getAllOutreachMessages(),
        api.searchLeads({ size: 100 })
      ]);
      setMessages(allMsgs || []);
      setLeads(leadRes.content || []);
      if (leadRes.content && leadRes.content.length > 0) {
        setSelectedLeadId(leadRes.content[0].id);
      }
    } catch (err) {
      console.error('Failed to load outreach data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadId) return;
    try {
      setGenerating(true);
      const msg = await api.generateOutreachDraft(Number(selectedLeadId), tone, portfolioProject);
      setMessages([msg, ...messages]);
      setShowModal(false);
      alert('Personalized outreach copy generated based on verified technical observations.');
    } catch (err: any) {
      alert(`Outreach generation failed: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleSend = async (msgId: number) => {
    if (!confirm('Are you sure you want to send this email via Gmail? Daily quota applies.')) return;
    try {
      setSendingId(msgId);
      const updated = await api.sendOutreachEmail(msgId);
      setMessages(messages.map((m) => (m.id === msgId ? updated : m)));
      alert('Email successfully transmitted via Gmail!');
    } catch (err: any) {
      alert(`Send failed: ${err.message}`);
    } finally {
      setSendingId(null);
    }
  };

  const handleCreateDraft = async (msgId: number) => {
    try {
      setSendingId(msgId);
      const updated = await api.syncToGmailDraft(msgId);
      setMessages(messages.map((m) => (m.id === msgId ? updated : m)));
      alert('Saved directly to your Gmail Drafts folder!');
    } catch (err: any) {
      alert(`Draft creation failed: ${err.message}`);
    } finally {
      setSendingId(null);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Email text copied to clipboard!');
  };

  const handleSuppress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suppressEmail) return;
    try {
      await api.suppressEmail(suppressEmail, suppressReason);
      alert(`Added ${suppressEmail} to strict suppression blacklist.`);
      setShowSuppressModal(false);
      setSuppressEmail('');
    } catch (err: any) {
      alert(`Suppression failed: ${err.message}`);
    }
  };

  const sentCountToday = messages.filter(
    (m) => m.status === 'SENT' && m.sentAt && new Date(m.sentAt).toDateString() === new Date().toDateString()
  ).length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Send className="text-blue-400" size={20} /> Outreach Hub & Sender Policy
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Engineered B2B outreach with zero fluff, authentic portfolio evidence, and strict rate-limiting.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSuppressModal(true)}
            className="px-3.5 py-2 bg-[#171b24] hover:bg-[#1f2430] border border-[#2d3446] text-xs font-medium text-gray-300 rounded-lg flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck size={14} className="text-red-400" />
            Suppression Blacklist
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
          >
            <Plus size={16} /> New AI Outreach Pitch
          </button>
        </div>
      </div>

      {/* Quota & Guardrail Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-gray-500 block text-xs">Daily Sending Quota</span>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {sentCountToday} <span className="text-xs text-gray-500">/ 5 emails limit</span>
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-blue-950/60 border border-blue-800 text-blue-400">
            <Send size={18} />
          </div>
        </div>

        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-gray-500 block text-xs">Anti-Spam Verification</span>
            <div className="text-sm font-semibold text-emerald-400 mt-0.5 flex items-center gap-1">
              <CheckCircle2 size={14} /> Server-Side Enforced
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-400">
            <ShieldCheck size={18} />
          </div>
        </div>

        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-gray-500 block text-xs">Total Pitches Formulated</span>
            <div className="text-xl font-bold font-mono text-white mt-0.5">{messages.length}</div>
          </div>
          <div className="p-2.5 rounded-lg bg-purple-950/60 border border-purple-800 text-purple-400">
            <Sparkles size={18} />
          </div>
        </div>
      </div>

      {/* Outreach Messages List */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-gray-200">Outreach Queue & History</h2>

        {loading ? (
          <div className="py-20 text-center text-xs text-gray-500">Loading outreach messages...</div>
        ) : messages.length === 0 ? (
          <div className="bg-[#11141a] border border-[#212631] rounded-xl p-12 text-center text-xs text-gray-400">
            No outreach emails generated yet. Click "New AI Outreach Pitch" to compose one.
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="bg-[#11141a] border border-[#212631] rounded-xl p-5 space-y-4 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#212631] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">Recipient:</span>
                      <span className="text-xs font-semibold text-white">{msg.recipientEmail}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          msg.status === 'SENT'
                            ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                            : 'bg-amber-950/60 text-amber-400 border border-amber-800'
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1.5">{msg.subject}</h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleCopy(msg.bodyText)}
                      className="px-3 py-1.5 bg-[#171b24] hover:bg-[#1f2430] border border-[#2d3446] text-xs font-medium text-gray-300 rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <Copy size={13} /> Copy Text
                    </button>
                    {msg.status === 'DRAFT' && (
                      <>
                        <button
                          onClick={() => handleCreateDraft(msg.id)}
                          disabled={sendingId === msg.id}
                          className="px-3 py-1.5 bg-[#171b24] hover:bg-[#1f2430] border border-[#2d3446] text-xs font-medium text-blue-300 rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
                        >
                          <Inbox size={13} />
                          {sendingId === msg.id ? 'Saving...' : 'Save as Gmail Draft'}
                        </button>
                        <button
                          onClick={() => handleSend(msg.id)}
                          disabled={sendingId === msg.id}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white rounded-lg flex items-center gap-1.5 transition-colors disabled:opacity-50"
                        >
                          <Send size={13} />
                          {sendingId === msg.id ? 'Sending...' : 'Send via Gmail'}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-[#0e1117] p-4 rounded-lg text-xs font-mono text-gray-200 whitespace-pre-wrap leading-relaxed border border-[#212631]">
                  {msg.bodyText}
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-gray-500">
                  <span>Outreach #{msg.id}</span>
                  {msg.sentAt && <span>Sent At: {new Date(msg.sentAt).toLocaleString()}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#212631] rounded-2xl p-6 max-w-lg w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Generate Tailored Outreach Pitch</h3>
            <p className="text-xs text-gray-400 mb-4">
              AI crafts an email referencing specific technical observations and verified case studies.
            </p>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Select Target Lead</label>
                <select
                  required
                  value={selectedLeadId}
                  onChange={(e) => setSelectedLeadId(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                >
                  <option value="">-- Choose Prospect --</option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.businessName} ({l.qualificationPriority} Priority, {l.qualificationScore}/100)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Communication Angle / Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                >
                  <option value="problem-solver">Problem Solver (Observation-led engineering fix)</option>
                  <option value="value-first">Value First (High-impact business efficiency)</option>
                  <option value="peer-engineer">Peer Engineer (Technical architecture discussion)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Featured Portfolio Project</label>
                <select
                  value={portfolioProject}
                  onChange={(e) => setPortfolioProject(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                >
                  {PORTFOLIO_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name}
                    </option>
                  ))}
                </select>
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
                  disabled={generating || !selectedLeadId}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  {generating ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Crafting Pitch...
                    </>
                  ) : (
                    'Generate Draft'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Suppression Modal */}
      {showSuppressModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#212631] rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Add to Suppression Blacklist</h3>
            <p className="text-xs text-gray-400 mb-4">
              Strictly prevents any outbound outreach or automated follow-ups to this address.
            </p>

            <form onSubmit={handleSuppress} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={suppressEmail}
                  onChange={(e) => setSuppressEmail(e.target.value)}
                  placeholder="contact@company.com"
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Suppression Reason</label>
                <input
                  type="text"
                  required
                  value={suppressReason}
                  onChange={(e) => setSuppressReason(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSuppressModal(false)}
                  className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg"
                >
                  Blacklist Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

