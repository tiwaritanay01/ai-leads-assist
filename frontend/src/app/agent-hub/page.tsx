'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Cpu,
  Globe,
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Mail,
  Zap,
  ExternalLink,
  ShieldCheck,
  Play,
  Edit3,
  SkipForward,
  Save,
} from 'lucide-react';

const rawAiUrl = process.env.NEXT_PUBLIC_AI_SERVICE_URL || 'http://localhost:8001';
const normalizedAiUrl = rawAiUrl.startsWith('http://') || rawAiUrl.startsWith('https://') ? rawAiUrl : `https://${rawAiUrl}`;
const AI_HUB_BASE = normalizedAiUrl.replace(/\/$/, '') + '/api/v1/hub';

interface Provider {
  id: string;
  name: string;
  provider_type: string;
  api_key_masked: string;
  has_key: boolean;
  base_url: string;
  model: string;
  role_tier: string;
  priority: number;
  daily_token_limit: number;
  daily_request_limit: number;
  tokens_used_today: number;
  requests_today: number;
  cooldown_until?: string | null;
  last_error?: string | null;
  enabled: boolean;
}

interface Draft {
  id: string;
  source: string;
  company_name: string;
  role_title: string;
  job_url: string;
  contact_email: string;
  contact_name: string;
  tags: string[];
  scraped_summary: string;
  fit_score: number;
  fit_rationale: string;
  subject: string;
  body: string;
  provider_used: string;
  tokens_used: number;
  status: string;
  error_message?: string | null;
  created_at: string;
  sent_at?: string | null;
}

interface MailerConfig {
  sender_name: string;
  sender_email: string;
  has_gmail_app_password: boolean;
  portfolio_url: string;
  sender_bio: string;
  daily_send_limit: number;
  sends_today: number;
}

export default function AgentHubPage() {
  const [activeTab, setActiveTab] = useState<'queue' | 'scraper' | 'providers'>('queue');
  const [providers, setProviders] = useState<Provider[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [mailer, setMailer] = useState<MailerConfig | null>(null);
  const [usage, setUsage] = useState<any>(null);
  const [omnirouteStatus, setOmnirouteStatus] = useState<{
    running: boolean;
    registered: boolean;
    models: string[];
  } | null>(null);
  const [connectingOmni, setConnectingOmni] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Scraper state
  const [sources, setSources] = useState<string[]>(['hn_hiring', 'remotive', 'remoteok']);
  const [keywordsText, setKeywordsText] = useState('python, next.js, react, fastapi, ai, remote');
  const [customUrlsText, setCustomUrlsText] = useState('');
  const [maxResults, setMaxResults] = useState(12);
  const [useAiDrafting, setUseAiDrafting] = useState(true);
  const [scraping, setScraping] = useState(false);

  // Editing draft state
  const [editingDraft, setEditingDraft] = useState<Draft | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [batchSending, setBatchSending] = useState(false);

  // Add provider form state
  const [newProv, setNewProv] = useState({
    name: 'OpenRouter Primary',
    provider_type: 'openrouter',
    api_key: '',
    base_url: 'https://openrouter.ai/api/v1',
    model: 'google/gemini-2.0-flash-001',
    role_tier: 'general',
    priority: 1,
    daily_token_limit: 100000,
    daily_request_limit: 200,
  });

  // Mailer form state
  const [mailerForm, setMailerForm] = useState({
    sender_name: 'Tanay Tiwari',
    sender_email: '',
    gmail_app_password: '',
    portfolio_url: 'https://github.com/tiwaritanay01',
    sender_bio: 'Full-Stack Software Engineer (Next.js, React, Python, FastAPI, AI Automation)',
    daily_send_limit: 10,
  });

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 5000);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [usageRes, draftsRes, mailerRes, omniRes] = await Promise.all([
        fetch(`${AI_HUB_BASE}/usage`).then((r) => r.json()),
        fetch(`${AI_HUB_BASE}/drafts${statusFilter !== 'all' ? `?status=${statusFilter}` : ''}`).then((r) => r.json()),
        fetch(`${AI_HUB_BASE}/mailer-config`).then((r) => r.json()),
        fetch(`${AI_HUB_BASE}/omniroute-status`).then((r) => r.json()).catch(() => null),
      ]);
      setUsage(usageRes);
      setProviders(usageRes.providers || []);
      setDrafts(Array.isArray(draftsRes) ? draftsRes : []);
      setMailer(mailerRes);
      if (omniRes) setOmnirouteStatus(omniRes);
      setMailerForm((prev) => ({
        ...prev,
        sender_name: mailerRes.sender_name || prev.sender_name,
        sender_email: mailerRes.sender_email || '',
        portfolio_url: mailerRes.portfolio_url || prev.portfolio_url,
        sender_bio: mailerRes.sender_bio || prev.sender_bio,
        daily_send_limit: mailerRes.daily_send_limit || 10,
      }));
    } catch (e: any) {
      notify(`Could not reach AI Hub (${AI_HUB_BASE}). Start ai-service on port 8001.`, 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleConnectOmniroute = async () => {
    setConnectingOmni(true);
    try {
      const res = await fetch(`${AI_HUB_BASE}/omniroute-connect`, { method: 'POST' });
      const data = await res.json();
      if (data.connected) {
        notify(`Local OmniRoute connected & inference verified (${data.models?.length || 0} models available).`);
      } else {
        notify(data.message || data.inference_test?.message || 'Local OmniRoute inference check failed.', 'error');
      }
      await loadAll();
    } catch (e: any) {
      notify(e.message || 'Failed to connect Local OmniRoute', 'error');
    } finally {
      setConnectingOmni(false);
    }
  };

  const handleRunScrape = async () => {
    setScraping(true);
    try {
      const res = await fetch(`${AI_HUB_BASE}/scrape`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sources,
          keywords: keywordsText.split(',').map((s) => s.trim()).filter(Boolean),
          custom_urls: customUrlsText.split('\n').map((s) => s.trim()).filter(Boolean),
          max_results: maxResults,
          use_ai_drafting: useAiDrafting,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Scrape failed');
      notify(`Scraped ${data.scraped_total} listings, created ${data.new_drafts_created} drafts (${data.with_direct_email} with direct emails).`);
      setActiveTab('queue');
      await loadAll();
    } catch (e: any) {
      notify(e.message || 'Scrape failed', 'error');
    } finally {
      setScraping(false);
    }
  };

  const handleSaveProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${AI_HUB_BASE}/providers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProv),
      });
      if (!res.ok) throw new Error('Failed to save provider');
      notify('AI provider saved to routing pool.');
      setNewProv((p) => ({ ...p, api_key: '' }));
      await loadAll();
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  const handleTestProvider = async (id: string) => {
    try {
      const res = await fetch(`${AI_HUB_BASE}/providers/${id}/test`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        notify(`Provider OK: "${data.reply}" (${data.tokens_used} tokens)`);
      } else {
        notify(`Test failed: ${data.message}`, 'error');
      }
      await loadAll();
    } catch (e: any) {
      notify(e.message, 'error');
    }
  };

  const handleDeleteProvider = async (id: string) => {
    await fetch(`${AI_HUB_BASE}/providers/${id}`, { method: 'DELETE' });
    notify('Provider removed');
    await loadAll();
  };

  const handleSaveMailer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${AI_HUB_BASE}/mailer-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mailerForm),
      });
      if (!res.ok) throw new Error('Failed to save mailer config');
      notify('Gmail SMTP & sender profile updated.');
      setMailerForm((f) => ({ ...f, gmail_app_password: '' }));
      await loadAll();
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  const handleUpdateDraftStatus = async (id: string, status: string) => {
    await fetch(`${AI_HUB_BASE}/drafts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await loadAll();
  };

  const handleSaveDraftEdits = async () => {
    if (!editingDraft) return;
    await fetch(`${AI_HUB_BASE}/drafts/${editingDraft.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contact_email: editingDraft.contact_email,
        subject: editingDraft.subject,
        body: editingDraft.body,
      }),
    });
    setEditingDraft(null);
    notify('Draft updated.');
    await loadAll();
  };

  const handleSendSingle = async (id: string) => {
    setSendingId(id);
    try {
      const res = await fetch(`${AI_HUB_BASE}/drafts/${id}/send`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        notify(data.message);
      } else {
        notify(data.message, 'error');
      }
      await loadAll();
    } finally {
      setSendingId(null);
    }
  };

  const handleBatchSend = async () => {
    setBatchSending(true);
    try {
      const res = await fetch(`${AI_HUB_BASE}/drafts/batch-send`, { method: 'POST' });
      const data = await res.json();
      notify(`Batch complete: ${data.sent_count}/${data.attempted} approved emails sent.`, data.errors?.length ? 'error' : 'success');
      await loadAll();
    } finally {
      setBatchSending(false);
    }
  };

  const toggleSource = (src: string) => {
    setSources((prev) => (prev.includes(src) ? prev.filter((s) => s !== src) : [...prev, src]));
  };

  const onProviderTypeChange = (ptype: string) => {
    const presets: Record<string, { base_url: string; model: string }> = {
      omniroute: { base_url: 'http://localhost:20128/v1', model: 'auto' },
      openrouter: { base_url: 'https://openrouter.ai/api/v1', model: 'google/gemini-2.0-flash-001' },
      gemini: { base_url: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-3.5-flash-lite' },
      groq: { base_url: 'https://api.groq.com/openai/v1', model: 'openai/gpt-oss-20b' },
      openai: { base_url: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
      anthropic: { base_url: 'https://api.anthropic.com/v1', model: 'claude-3-5-haiku-latest' },
      ollama: { base_url: 'http://localhost:11434/v1', model: 'llama3.2:latest' },
      custom: { base_url: 'https://openrouter.ai/api/v1', model: 'meta-llama/llama-3.3-70b-instruct:free' },
    };
    const p = presets[ptype] || presets.custom;
    setNewProv((prev) => ({ ...prev, provider_type: ptype, base_url: p.base_url, model: p.model }));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#212631] pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <Cpu className="w-6 h-6 text-blue-400" />
              <h1 className="text-2xl font-semibold text-white tracking-tight">Multi-AI Agent Hub & Cold Outreach</h1>
            </div>
            <p className="text-sm text-gray-400 mt-1">
              Orchestrate OpenRouter, Gemini, OpenAI, Anthropic & Ollama with token caps, scrape freelance/remote jobs, and send approved emails via Gmail.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="px-3 py-1.5 rounded-lg border border-[#212631] bg-[#11141a] text-xs flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  omnirouteStatus?.running ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'
                }`}
              />
              <span className="text-gray-300">
                OmniRoute:{' '}
                <strong className={omnirouteStatus?.running ? 'text-emerald-400' : 'text-gray-400'}>
                  {omnirouteStatus?.running
                    ? `Online (${omnirouteStatus.models?.length || 0} models)`
                    : 'Offline (:20128)'}
                </strong>
              </span>
              {omnirouteStatus?.running && !omnirouteStatus.registered && (
                <button
                  onClick={handleConnectOmniroute}
                  disabled={connectingOmni}
                  className="ml-1 px-2 py-0.5 text-[11px] bg-blue-600 hover:bg-blue-700 text-white rounded"
                >
                  {connectingOmni ? 'Testing...' : 'Connect & Test'}
                </button>
              )}
            </div>
            <button
              onClick={loadAll}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-gray-200 bg-[#161b22] border border-[#2d3748] rounded-lg hover:bg-[#1f2631]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Hub
            </button>
          </div>
        </div>

        {/* Toast */}
        {toast && (
          <div
            className={`p-3.5 rounded-lg border text-xs flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Top Telemetry Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-[#11141a] border border-[#212631] rounded-xl">
            <div className="text-xs text-gray-400">Active AI Workers</div>
            <div className="text-2xl font-semibold text-white mt-1">{usage?.active_providers ?? 0} / {usage?.total_providers ?? 0}</div>
            <div className="text-[11px] text-blue-400 mt-0.5">Auto-fallback enabled</div>
          </div>
          <div className="p-4 bg-[#11141a] border border-[#212631] rounded-xl">
            <div className="text-xs text-gray-400">Tokens Used Today</div>
            <div className="text-2xl font-semibold text-white mt-1">{(usage?.tokens_used_today ?? 0).toLocaleString()}</div>
            <div className="text-[11px] text-gray-500 mt-0.5">Cap: {(usage?.daily_token_capacity ?? 0).toLocaleString()}</div>
          </div>
          <div className="p-4 bg-[#11141a] border border-[#212631] rounded-xl">
            <div className="text-xs text-gray-400">Pending Review Drafts</div>
            <div className="text-2xl font-semibold text-amber-400 mt-1">
              {drafts.filter((d) => d.status === 'pending_review').length}
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">Awaiting approval</div>
          </div>
          <div className="p-4 bg-[#11141a] border border-[#212631] rounded-xl">
            <div className="text-xs text-gray-400">Gmail Sends Today</div>
            <div className="text-2xl font-semibold text-emerald-400 mt-1">
              {mailer?.sends_today ?? 0} / {mailer?.daily_send_limit ?? 10}
            </div>
            <div className="text-[11px] text-gray-500 mt-0.5">
              {mailer?.has_gmail_app_password ? 'SMTP Configured' : 'SMTP Not Set'}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[#212631] pb-3">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === 'queue' ? 'bg-blue-600 text-white' : 'bg-[#11141a] text-gray-400 hover:text-white border border-[#212631]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" /> Draft & Review Queue ({drafts.length})
          </button>
          <button
            onClick={() => setActiveTab('scraper')}
            className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === 'scraper' ? 'bg-blue-600 text-white' : 'bg-[#11141a] text-gray-400 hover:text-white border border-[#212631]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" /> Web Scraper & Job Discovery
          </button>
          <button
            onClick={() => setActiveTab('providers')}
            className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === 'providers' ? 'bg-blue-600 text-white' : 'bg-[#11141a] text-gray-400 hover:text-white border border-[#212631]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" /> AI Keys, Token Caps & Gmail SMTP
          </button>
        </div>

        {/* TAB 1: DRAFT & REVIEW QUEUE */}
        {activeTab === 'queue' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {['all', 'pending_review', 'approved', 'sent', 'skipped', 'failed'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs capitalize ${
                      statusFilter === st ? 'bg-[#1f2631] text-white border border-blue-500/40' : 'text-gray-400 hover:text-gray-200 bg-[#11141a] border border-[#212631]'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
              <button
                onClick={handleBatchSend}
                disabled={batchSending}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {batchSending ? 'Sending Approved...' : 'Send All Approved'}
              </button>
            </div>

            {drafts.length === 0 ? (
              <div className="p-12 bg-[#11141a] border border-[#212631] rounded-xl text-center">
                <Globe className="w-8 h-8 text-gray-600 mx-auto mb-3" />
                <div className="text-sm font-medium text-gray-200">No outreach drafts yet</div>
                <p className="text-xs text-gray-500 mt-1">
                  Go to the <strong>Web Scraper & Job Discovery</strong> tab to scrape live remote/freelance roles and generate tailored cold emails.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {drafts.map((d) => (
                  <div key={d.id} className="p-5 bg-[#11141a] border border-[#212631] rounded-xl space-y-3">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-white">{d.company_name}</span>
                          <span className="text-xs text-gray-400">— {d.role_title}</span>
                          <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            {d.source}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Fit {d.fit_score}%
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-[#1f2631] text-gray-300 uppercase">
                            {d.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1 flex flex-wrap items-center gap-3">
                          <span>To: <strong className="text-gray-200">{d.contact_email || 'No email extracted (add manually)'}</strong></span>
                          <span>Engine: <span className="text-gray-300">{d.provider_used}</span></span>
                          {d.job_url && (
                            <a href={d.job_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1">
                              Source <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setEditingDraft(d)}
                          className="px-2.5 py-1.5 text-xs text-gray-300 bg-[#161b22] border border-[#2d3748] rounded-lg hover:bg-[#1f2631] inline-flex items-center gap-1"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                        {d.status !== 'approved' && d.status !== 'sent' && (
                          <button
                            onClick={() => handleUpdateDraftStatus(d.id, 'approved')}
                            className="px-2.5 py-1.5 text-xs text-blue-300 bg-blue-500/10 border border-blue-500/30 rounded-lg hover:bg-blue-500/20"
                          >
                            Approve
                          </button>
                        )}
                        {d.status !== 'sent' && (
                          <button
                            onClick={() => handleSendSingle(d.id)}
                            disabled={sendingId === d.id || !d.contact_email}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-40 inline-flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" /> {sendingId === d.id ? 'Sending...' : 'Send Now'}
                          </button>
                        )}
                        {d.status === 'pending_review' && (
                          <button
                            onClick={() => handleUpdateDraftStatus(d.id, 'skipped')}
                            className="p-1.5 text-gray-500 hover:text-gray-300"
                            title="Skip"
                          >
                            <SkipForward className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="p-3 bg-[#090b0e] border border-[#1f2631] rounded-lg text-xs space-y-1.5">
                      <div className="font-medium text-gray-200">Subject: {d.subject}</div>
                      <pre className="text-gray-400 whitespace-pre-wrap font-sans leading-relaxed">{d.body}</pre>
                    </div>
                    {d.error_message && <div className="text-xs text-rose-400">Error: {d.error_message}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: WEB SCRAPER */}
        {activeTab === 'scraper' && (
          <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-white">Automated Freelance & Remote Job Scraper</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Scrapes public feeds and company pages, pre-filters by your skills in Python (0 LLM tokens), extracts founder/hiring emails, and drafts personalized outreach in parallel.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-300">Public Sources</label>
              <div className="flex flex-wrap gap-3">
                {[
                  { id: 'hn_hiring', label: 'Hacker News (Who is Hiring — direct founder emails)' },
                  { id: 'remotive', label: 'Remotive (Remote Software Dev)' },
                  { id: 'remoteok', label: 'RemoteOK (Remote & Contract)' },
                ].map((s) => (
                  <label key={s.id} className="flex items-center gap-2 px-3 py-2 bg-[#090b0e] border border-[#212631] rounded-lg text-xs text-gray-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sources.includes(s.id)}
                      onChange={() => toggleSource(s.id)}
                      className="accent-blue-500"
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-300 block mb-1">Target Skills / Keywords (comma-separated)</label>
                <input
                  type="text"
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-300 block mb-1">Max New Drafts Per Run</label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={maxResults}
                  onChange={(e) => setMaxResults(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-300 block mb-1">Custom Company / Careers / Job URLs (optional, one per line)</label>
              <textarea
                rows={3}
                value={customUrlsText}
                onChange={(e) => setCustomUrlsText(e.target.value)}
                placeholder="https://example-startup.com/careers"
                className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white font-mono"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={useAiDrafting}
                onChange={(e) => setUseAiDrafting(e.target.checked)}
                className="accent-blue-500"
              />
              Use Multi-AI Router for personalized cold email drafting (falls back to 0-token template if no keys configured)
            </label>

            <button
              onClick={handleRunScrape}
              disabled={scraping}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {scraping ? 'Scraping & Drafting in Parallel...' : 'Run Discovery & Generate Drafts'}
            </button>
          </div>
        )}

        {/* TAB 3: AI PROVIDERS & GMAIL SMTP */}
        {activeTab === 'providers' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Add AI Provider */}
            <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Add AI Key to Routing Pool</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Keys are stored locally in SQLite and never returned unmasked. If one hits a free cap or 429, the router auto-switches to the next key.
                </p>
              </div>
              <form onSubmit={handleSaveProvider} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Provider Type</label>
                    <select
                      value={newProv.provider_type}
                      onChange={(e) => onProviderTypeChange(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                    >
                      <option value="omniroute">Local OmniRoute (localhost:20128)</option>
                      <option value="openrouter">OpenRouter</option>
                      <option value="gemini">Google Gemini</option>
                      <option value="groq">Groq (Fast Llama/Mixtral)</option>
                      <option value="openai">OpenAI</option>
                      <option value="anthropic">Anthropic Claude</option>
                      <option value="ollama">Local Ollama</option>
                      <option value="custom">Custom / Referral Key</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Label</label>
                    <input
                      type="text"
                      required
                      value={newProv.name}
                      onChange={(e) => setNewProv({ ...newProv, name: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 block mb-1">API Key (leave blank for local Ollama)</label>
                  <input
                    type="password"
                    value={newProv.api_key}
                    onChange={(e) => setNewProv({ ...newProv, api_key: e.target.value })}
                    placeholder="sk-or-v1-... / AIza... / sk-..."
                    className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Base URL</label>
                    <input
                      type="text"
                      value={newProv.base_url}
                      onChange={(e) => setNewProv({ ...newProv, base_url: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Model ID</label>
                    <input
                      type="text"
                      value={newProv.model}
                      onChange={(e) => setNewProv({ ...newProv, model: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Role Tier</label>
                    <select
                      value={newProv.role_tier}
                      onChange={(e) => setNewProv({ ...newProv, role_tier: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                    >
                      <option value="general">General</option>
                      <option value="writer">Email Writer</option>
                      <option value="scraper">Scraper / Filter</option>
                      <option value="qualifier">Qualifier</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Priority (1=top)</label>
                    <input
                      type="number"
                      value={newProv.priority}
                      onChange={(e) => setNewProv({ ...newProv, priority: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Daily Token Cap</label>
                    <input
                      type="number"
                      value={newProv.daily_token_limit}
                      onChange={(e) => setNewProv({ ...newProv, daily_token_limit: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" /> Add to AI Pool
                </button>
              </form>

              {/* Configured Providers List */}
              <div className="space-y-2 pt-3 border-t border-[#212631]">
                <div className="text-xs font-semibold text-gray-300">Active Pool ({providers.length})</div>
                {providers.map((p) => (
                  <div key={p.id} className="p-3 bg-[#090b0e] border border-[#212631] rounded-lg flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">
                        #{p.priority} {p.name} <span className="text-gray-500">({p.model})</span>
                      </div>
                      <div className="text-[11px] text-gray-400 font-mono">
                        {p.api_key_masked || 'No key'} · {p.role_tier} · {p.tokens_used_today}/{p.daily_token_limit} tok
                      </div>
                      {p.last_error && <div className="text-[10px] text-amber-400 truncate">{p.last_error}</div>}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleTestProvider(p.id)}
                        className="px-2 py-1 text-[11px] bg-[#161b22] border border-[#2d3748] text-gray-200 rounded hover:bg-[#1f2631]"
                      >
                        Test
                      </button>
                      <button
                        onClick={() => handleDeleteProvider(p.id)}
                        className="p-1 text-gray-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Gmail SMTP & Sender Profile */}
            <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="text-base font-semibold text-white">Gmail SMTP & Freelance Sender Profile</h2>
                  <p className="text-xs text-gray-400">Use a Google App Password (16 characters) so cold emails send directly from your Gmail.</p>
                </div>
              </div>
              <form onSubmit={handleSaveMailer} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Your Name</label>
                    <input
                      type="text"
                      value={mailerForm.sender_name}
                      onChange={(e) => setMailerForm({ ...mailerForm, sender_name: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Gmail Address</label>
                    <input
                      type="email"
                      value={mailerForm.sender_email}
                      onChange={(e) => setMailerForm({ ...mailerForm, sender_email: e.target.value })}
                      placeholder="you@gmail.com"
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">
                      Gmail App Password {mailer?.has_gmail_app_password ? '(Set)' : '(Not set)'}
                    </label>
                    <input
                      type="password"
                      value={mailerForm.gmail_app_password}
                      onChange={(e) => setMailerForm({ ...mailerForm, gmail_app_password: e.target.value })}
                      placeholder="xxxx xxxx xxxx xxxx"
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Daily Send Cap</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={mailerForm.daily_send_limit}
                      onChange={(e) => setMailerForm({ ...mailerForm, daily_send_limit: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Portfolio / GitHub URL</label>
                  <input
                    type="text"
                    value={mailerForm.portfolio_url}
                    onChange={(e) => setMailerForm({ ...mailerForm, portfolio_url: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Short Freelance Bio (used in AI cold emails)</label>
                  <textarea
                    rows={3}
                    value={mailerForm.sender_bio}
                    onChange={(e) => setMailerForm({ ...mailerForm, sender_bio: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  <Save className="w-3.5 h-3.5" /> Save Mailer Config
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Edit Draft Modal */}
        {editingDraft && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div className="bg-[#11141a] border border-[#212631] rounded-xl max-w-2xl w-full p-6 space-y-4">
              <h3 className="text-sm font-semibold text-white">Edit Cold Email — {editingDraft.company_name}</h3>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Recipient Email</label>
                <input
                  type="email"
                  value={editingDraft.contact_email}
                  onChange={(e) => setEditingDraft({ ...editingDraft, contact_email: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Subject</label>
                <input
                  type="text"
                  value={editingDraft.subject}
                  onChange={(e) => setEditingDraft({ ...editingDraft, subject: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Body</label>
                <textarea
                  rows={8}
                  value={editingDraft.body}
                  onChange={(e) => setEditingDraft({ ...editingDraft, body: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#090b0e] border border-[#212631] rounded-lg text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setEditingDraft(null)}
                  className="px-3.5 py-1.5 text-xs text-gray-300 bg-[#161b22] border border-[#2d3748] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveDraftEdits}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
  );
}
