'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Globe,
  Mail,
  Phone,
  Sparkles,
  Building,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  Edit3,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  FileText,
  DollarSign,
  ChevronRight,
  TrendingUp,
  Cpu,
  Layers,
  Award
} from 'lucide-react';
import { api, Lead, EmailMessage } from '@/lib/api';

const STATUS_OPTIONS = [
  'DISCOVERED',
  'ENRICHED',
  'QUALIFIED',
  'CONTACTED',
  'REPLIED',
  'INTERESTED',
  'QUOTED',
  'NEGOTIATING',
  'WON',
  'ARCHIVED'
];

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const leadId = parseInt(resolvedParams.id, 10);
  const router = useRouter();

  const [lead, setLead] = useState<Lead | null>(null);
  const [messages, setMessages] = useState<EmailMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'evidence' | 'qualification' | 'outreach' | 'timeline' | 'contacts'>('evidence');

  // Override Modal state
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideScore, setOverrideScore] = useState(85);
  const [overridePriority, setOverridePriority] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [overrideRationale, setOverrideRationale] = useState('');

  // Edit notes state
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesText, setNotesText] = useState('');

  useEffect(() => {
    loadLeadData();
  }, [leadId]);

  const loadLeadData = async () => {
    try {
      setLoading(true);
      const data = await api.getLead(leadId);
      setLead(data);
      setNotesText(data.notes || '');
      setOverrideScore(data.qualificationScore || 70);
      setOverridePriority(data.qualificationPriority || 'MEDIUM');

      const msgs = await api.getLeadMessages(leadId).catch(() => []);
      setMessages(msgs);
    } catch (err) {
      console.error('Failed to load lead:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    try {
      const updated = await api.updateLeadStatus(leadId, newStatus);
      setLead(updated);
    } catch (err: any) {
      alert(`Status update failed: ${err.message}`);
    }
  };

  const handleEnrich = async () => {
    try {
      setActionLoading(true);
      const updated = await api.enrichLead(leadId);
      setLead(updated);
      alert('Lead successfully enriched with technical website intelligence.');
    } catch (err: any) {
      alert(`Enrichment failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleQualify = async () => {
    try {
      setActionLoading(true);
      const updated = await api.qualifyLead(leadId);
      setLead(updated);
      alert(`Lead evaluated: ${updated.qualificationScore}/100 (${updated.qualificationPriority} Priority)`);
    } catch (err: any) {
      alert(`Qualification failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleOverrideScore = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      const updated = await api.overrideScore(leadId, overrideScore, overridePriority, overrideRationale);
      setLead(updated);
      setShowOverrideModal(false);
      alert('Lead qualification score overridden successfully.');
    } catch (err: any) {
      alert(`Score override failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateOutreach = async () => {
    try {
      setActionLoading(true);
      const msg = await api.generateOutreachDraft(leadId, 'problem-solver');
      setMessages((prev) => [msg, ...prev]);
      setActiveTab('outreach');
      alert('Outreach pitch generated tailored to verified technical observations.');
    } catch (err: any) {
      alert(`Outreach generation failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveNotes = async () => {
    try {
      const updated = await api.updateLead(leadId, { notes: notesText });
      setLead(updated);
      setEditingNotes(false);
    } catch (err: any) {
      alert(`Failed to save notes: ${err.message}`);
    }
  };

  const handleSendDraft = async (msgId: number) => {
    try {
      setActionLoading(true);
      const updated = await api.sendOutreachEmail(msgId);
      setMessages((prev) => prev.map((m) => (m.id === msgId ? updated : m)));
      alert('Email sent successfully via Gmail integration!');
    } catch (err: any) {
      alert(`Send failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-mono text-gray-400">Loading Lead Intelligence Dossier #{leadId}...</p>
        </div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-white">Lead Not Found</h2>
        <p className="text-sm text-gray-400 mt-1 mb-4">The requested lead record does not exist or was deleted.</p>
        <Link href="/leads" className="px-4 py-2 bg-blue-600 rounded-lg text-sm text-white">
          Return to Leads CRM
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Back and Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/leads"
          className="inline-flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back to Leads
        </Link>
        <div className="text-xs font-mono text-gray-500">LEAD ID: #{lead.id}</div>
      </div>

      {/* Header Profile Card */}
      <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#212631]">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-white">{lead.businessName}</h1>
              {lead.qualificationPriority === 'HIGH' && (
                <span className="px-2.5 py-1 bg-emerald-950/60 text-emerald-400 border border-emerald-800 text-xs font-mono font-semibold rounded-full flex items-center gap-1">
                  <Award size={12} /> HIGH PRIORITY ({lead.qualificationScore}/100)
                </span>
              )}
              {lead.qualificationPriority === 'MEDIUM' && (
                <span className="px-2.5 py-1 bg-amber-950/60 text-amber-400 border border-amber-800 text-xs font-mono font-semibold rounded-full">
                  MEDIUM PRIORITY ({lead.qualificationScore}/100)
                </span>
              )}
              {lead.qualificationPriority === 'LOW' && (
                <span className="px-2.5 py-1 bg-gray-800 text-gray-400 border border-gray-700 text-xs font-mono rounded-full">
                  LOW PRIORITY ({lead.qualificationScore}/100)
                </span>
              )}
              {lead.scoreOverridden && (
                <span className="text-[10px] font-mono uppercase bg-purple-950/60 text-purple-300 border border-purple-800 px-2 py-0.5 rounded">
                  Human Overridden
                </span>
              )}
            </div>

            <p className="text-sm text-gray-300 max-w-3xl leading-relaxed">
              {lead.businessDescription || 'No description extracted yet. Run enrichment to crawl publicly available business details.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-gray-400">
              {lead.website && (
                <a
                  href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 hover:underline"
                >
                  <Globe size={13} /> {lead.website} <ExternalLink size={11} />
                </a>
              )}
              {lead.primaryEmail && (
                <span className="flex items-center gap-1.5">
                  <Mail size={13} className="text-gray-500" /> {lead.primaryEmail}
                </span>
              )}
              {lead.industry && (
                <span className="flex items-center gap-1.5">
                  <Building size={13} className="text-gray-500" /> {lead.industry}
                </span>
              )}
              {lead.city && (
                <span className="text-gray-500">
                  📍 {lead.city}{lead.country ? `, ${lead.country}` : ''}
                </span>
              )}
              <span className="font-mono text-gray-500">Source: {lead.source}</span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
            <button
              onClick={handleEnrich}
              disabled={actionLoading}
              className="px-3.5 py-2 bg-[#171b24] hover:bg-[#1f2430] border border-[#2d3446] text-xs font-medium text-gray-200 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Cpu size={14} className="text-cyan-400" />
              {actionLoading ? 'Enriching...' : 'Run Enrichment'}
            </button>
            <button
              onClick={handleQualify}
              disabled={actionLoading}
              className="px-3.5 py-2 bg-[#171b24] hover:bg-[#1f2430] border border-[#2d3446] text-xs font-medium text-gray-200 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Sparkles size={14} className="text-purple-400" />
              Re-score (AI)
            </button>
            <button
              onClick={() => setShowOverrideModal(true)}
              className="px-3.5 py-2 bg-[#171b24] hover:bg-[#1f2430] border border-[#2d3446] text-xs font-medium text-gray-200 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Edit3 size={14} className="text-amber-400" />
              Override Score
            </button>
            <button
              onClick={handleGenerateOutreach}
              disabled={actionLoading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50"
            >
              <Send size={14} />
              Draft Outreach
            </button>
          </div>
        </div>

        {/* Pipeline Stage Bar */}
        <div className="mt-4 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">CRM Stage:</span>
            <select
              value={lead.leadStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="px-3 py-1.5 bg-[#171b24] border border-[#282f40] rounded-lg text-xs font-semibold text-blue-400 focus:outline-none focus:border-blue-500"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-6 text-xs text-gray-400">
            <div>
              <span className="text-gray-500">Pipeline Value: </span>
              <span className="font-mono font-semibold text-emerald-400">
                ₹{lead.estimatedPipelineValue?.toLocaleString() || '0'}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Suggested Service: </span>
              <span className="font-semibold text-gray-200">{lead.suggestedService || 'Full-Stack Web Engineering'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-[#212631] flex gap-2">
        <button
          onClick={() => setActiveTab('evidence')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'evidence'
              ? 'border-blue-500 text-white'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Layers size={14} /> Technical Evidence ({lead.evidence?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('qualification')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'qualification'
              ? 'border-blue-500 text-white'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Sparkles size={14} /> Qualification Breakdown ({lead.qualificationScore}/100)
        </button>
        <button
          onClick={() => setActiveTab('outreach')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'outreach'
              ? 'border-blue-500 text-white'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Send size={14} /> Outreach Messages ({messages.length})
        </button>
        <button
          onClick={() => setActiveTab('contacts')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'contacts'
              ? 'border-blue-500 text-white'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Building size={14} /> Contacts ({lead.contacts?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'timeline'
              ? 'border-blue-500 text-white'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Clock size={14} /> Activity Timeline ({lead.activities?.length || 0})
        </button>
      </div>

      {/* Tab 1: Evidence */}
      {activeTab === 'evidence' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Verified Technical Observations</h3>
            <span className="text-xs text-gray-400">Strict SSRF guardrails enforced</span>
          </div>

          {(!lead.evidence || lead.evidence.length === 0) ? (
            <div className="bg-[#11141a] border border-[#212631] rounded-xl p-8 text-center">
              <Cpu size={32} className="text-gray-600 mx-auto mb-2" />
              <p className="text-xs text-gray-400">No technical observations recorded yet.</p>
              <button
                onClick={handleEnrich}
                className="mt-3 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg"
              >
                Crawl & Extract Evidence Now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lead.evidence.map((ev) => (
                <div key={ev.id} className="bg-[#11141a] border border-[#212631] rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase bg-blue-950/60 text-blue-400 border border-blue-800 px-2 py-0.5 rounded">
                      {ev.category}
                    </span>
                    <span className="text-[11px] font-mono text-gray-500">Confidence: {ev.confidence}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-white">{ev.title}</h4>
                  <p className="text-xs text-gray-300 leading-relaxed">{ev.observation}</p>
                  {ev.suggestedService && (
                    <div className="text-[11px] text-gray-400 pt-2 border-t border-[#212631]">
                      <span className="text-gray-500">Opportunity: </span>
                      <span className="text-blue-300 font-medium">{ev.suggestedService}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Qualification Breakdown */}
      {activeTab === 'qualification' && (
        <div className="space-y-6">
          <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">100-Point Weighted AI Evaluation Model</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Transparent criteria breakdown. Never a black-box judgment.
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold font-mono text-blue-400">{lead.qualificationScore}/100</div>
                <div className="text-[11px] font-mono text-gray-400">{lead.qualificationPriority} Priority</div>
              </div>
            </div>

            <div className="space-y-4">
              {(lead.scoreBreakdown && lead.scoreBreakdown.length > 0) ? (
                lead.scoreBreakdown.map((crit) => (
                  <div key={crit.id} className="bg-[#171b24] p-4 rounded-lg border border-[#262c3b]">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-white">
                        {crit.criterion} <span className="text-gray-400 font-mono">({crit.weight}%)</span>
                      </span>
                      <span className="text-xs font-mono font-semibold text-blue-400">
                        {crit.score}/100 <span className="text-gray-500">({crit.weightedScore.toFixed(1)} pts)</span>
                      </span>
                    </div>
                    <div className="w-full bg-[#0e1117] h-2 rounded-full overflow-hidden mb-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${crit.score}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-gray-300 leading-relaxed">{crit.rationale}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-gray-400">
                  Detailed score breakdown not yet computed. Click "Re-score (AI)" above.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Outreach Messages */}
      {activeTab === 'outreach' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Generated Outreach Campaigns</h3>
            <button
              onClick={handleGenerateOutreach}
              disabled={actionLoading}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
            >
              <Send size={12} /> New Outreach Draft
            </button>
          </div>

          {messages.length === 0 ? (
            <div className="bg-[#11141a] border border-[#212631] rounded-xl p-8 text-center">
              <Mail size={32} className="text-gray-600 mx-auto mb-2" />
              <p className="text-xs text-gray-400">No outreach emails generated for this lead yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div key={msg.id} className="bg-[#11141a] border border-[#212631] rounded-xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#212631] pb-3">
                    <div>
                      <div className="text-xs text-gray-400">
                        To: <span className="text-white font-medium">{msg.recipientEmail}</span>
                      </div>
                      <div className="text-sm font-semibold text-white mt-1">{msg.subject}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          msg.status === 'SENT'
                            ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                            : 'bg-amber-950/60 text-amber-400 border border-amber-800'
                        }`}
                      >
                        {msg.status}
                      </span>
                      {msg.status === 'DRAFT' && (
                        <button
                          onClick={() => handleSendDraft(msg.id)}
                          disabled={actionLoading}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-md flex items-center gap-1.5"
                        >
                          <Send size={12} /> Send Email
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="bg-[#0e1117] p-4 rounded-lg text-xs font-mono text-gray-200 whitespace-pre-wrap leading-relaxed border border-[#212631]">
                    {msg.bodyText}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Contacts */}
      {activeTab === 'contacts' && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-white">Identified Stakeholders & Contacts</h3>
          {(!lead.contacts || lead.contacts.length === 0) ? (
            <div className="bg-[#11141a] border border-[#212631] rounded-xl p-8 text-center text-xs text-gray-400">
              No individual contacts discovered yet. Primary business email: {lead.primaryEmail || 'None'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lead.contacts.map((c) => (
                <div key={c.id} className="bg-[#11141a] border border-[#212631] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-white">{c.contactName || 'Unnamed Contact'}</span>
                    {c.primaryContact && (
                      <span className="text-[10px] font-mono uppercase bg-blue-950/60 text-blue-400 border border-blue-800 px-2 py-0.5 rounded">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 space-y-1">
                    {c.contactTitle && <div>Role: {c.contactTitle}</div>}
                    {c.email && <div>Email: {c.email}</div>}
                    {c.phone && <div>Phone: {c.phone}</div>}
                    {c.provenance && <div className="text-[10px] text-gray-500">Found via: {c.provenance}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Timeline */}
      {activeTab === 'timeline' && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-white">Lead Audit & Activity Log</h3>
          {(!lead.activities || lead.activities.length === 0) ? (
            <div className="bg-[#11141a] border border-[#212631] rounded-xl p-8 text-center text-xs text-gray-400">
              No activity logs recorded.
            </div>
          ) : (
            <div className="bg-[#11141a] border border-[#212631] rounded-xl p-5 space-y-4">
              {lead.activities.map((act) => (
                <div key={act.id} className="flex items-start gap-3 border-l-2 border-blue-500/40 pl-3">
                  <div className="text-xs space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{act.action}</span>
                      <span className="text-[10px] font-mono text-gray-500">
                        {new Date(act.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300">{act.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notes Section */}
      <div className="bg-[#11141a] border border-[#212631] rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Internal Notes</h3>
          {editingNotes ? (
            <div className="flex gap-2">
              <button
                onClick={() => setEditingNotes(false)}
                className="px-2 py-1 text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNotes}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded"
              >
                Save
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditingNotes(true)}
              className="text-xs text-blue-400 hover:underline flex items-center gap-1"
            >
              <Edit3 size={12} /> Edit Notes
            </button>
          )}
        </div>
        {editingNotes ? (
          <textarea
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            rows={3}
            className="w-full p-3 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
            placeholder="Add internal research notes, context, or call details..."
          />
        ) : (
          <p className="text-xs text-gray-400 italic">
            {lead.notes || 'No internal notes recorded yet.'}
          </p>
        )}
      </div>

      {/* Override Score Modal */}
      {showOverrideModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#212631] rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2">Human Qualification Score Override</h3>
            <p className="text-xs text-gray-400 mb-4">
              AI qualification scores are never final. You can adjust the score and priority based on domain knowledge.
            </p>

            <form onSubmit={handleOverrideScore} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Adjusted Score: <span className="font-mono text-blue-400">{overrideScore}/100</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={overrideScore}
                  onChange={(e) => setOverrideScore(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Priority Classification</label>
                <select
                  value={overridePriority}
                  onChange={(e: any) => setOverridePriority(e.target.value)}
                  className="w-full p-2.5 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                >
                  <option value="HIGH">HIGH PRIORITY</option>
                  <option value="MEDIUM">MEDIUM PRIORITY</option>
                  <option value="LOW">LOW PRIORITY</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Override Rationale</label>
                <textarea
                  required
                  value={overrideRationale}
                  onChange={(e) => setOverrideRationale(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                  placeholder="Explain why the score was modified (e.g. Existing warm relationship, enterprise expansion)..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOverrideModal(false)}
                  className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg"
                >
                  Confirm Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

