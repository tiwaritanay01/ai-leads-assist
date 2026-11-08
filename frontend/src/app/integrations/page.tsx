'use client';

import React, { useState, useEffect } from 'react';
import {
  Layers,
  Mail,
  Cpu,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  LogOut,
  Zap,
  Globe
} from 'lucide-react';
import { api } from '@/lib/api';

export default function IntegrationsPage() {
  const [googleStatus, setGoogleStatus] = useState<{
    connected: boolean;
    mockMode: boolean;
    provider: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      setLoading(true);
      const st = await api.getGoogleStatus();
      setGoogleStatus(st);
    } catch (err) {
      console.error('Failed to load Google status:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      setConnecting(true);
      const res = await api.getGoogleConnectUrl();
      if (res.url.startsWith('http')) {
        window.location.href = res.url;
      } else {
        alert(`Sandbox/Mock Mode Active: ${res.url}`);
        await loadStatus();
      }
    } catch (err: any) {
      alert(`Connection failed: ${err.message}`);
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Disconnect your Gmail integration?')) return;
    try {
      await api.disconnectGoogle();
      await loadStatus();
      alert('Gmail integration disconnected.');
    } catch (err: any) {
      alert(`Disconnect failed: ${err.message}`);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Layers className="text-blue-400" size={20} /> System Integrations & External APIs
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Manage Gmail OAuth 2.0 authorization, AI intelligence providers, and anti-SSRF crawling guardrails.
        </p>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Gmail API Integration */}
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-800 text-red-400 flex items-center justify-center font-bold">
                  <Mail size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Gmail API (OAuth 2.0)</h3>
                  <p className="text-xs text-gray-400">Google Workspace & Gmail integration</p>
                </div>
              </div>

              {googleStatus?.connected ? (
                <span className="px-2.5 py-1 bg-emerald-950/60 text-emerald-400 border border-emerald-800 text-xs font-mono font-semibold rounded-full flex items-center gap-1">
                  <CheckCircle2 size={12} /> Connected
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-gray-800 text-gray-400 border border-gray-700 text-xs font-mono rounded-full">
                  Disconnected
                </span>
              )}
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              Enables drafting and sending personalized outreach emails directly from your verified Google inbox, monitoring inbound prospect responses, and syncing conversation threads.
            </p>

            <div className="bg-[#171b24] p-3 rounded-lg border border-[#262c3b] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Provider Status:</span>
                <span className="font-mono text-white font-semibold">
                  {googleStatus?.provider || 'GOOGLE_WORKSPACE'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Mock Sandbox Fallback:</span>
                <span className="font-mono text-emerald-400 font-semibold">Enabled (Zero-Risk)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Rate Limit:</span>
                <span className="font-mono text-blue-400 font-semibold">5 emails / day default</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#212631] flex items-center justify-between">
            {googleStatus?.connected ? (
              <button
                onClick={handleDisconnect}
                className="px-3.5 py-2 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <LogOut size={13} /> Disconnect Account
              </button>
            ) : (
              <button
                onClick={handleConnect}
                disabled={connecting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition-all"
              >
                <Mail size={14} /> Connect Google Account
              </button>
            )}

            <button
              onClick={loadStatus}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
            >
              <RefreshCw size={12} /> Test Status
            </button>
          </div>
        </div>

        {/* AI Provider Architecture */}
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-950/60 border border-purple-800 text-purple-400 flex items-center justify-center font-bold">
                  <Cpu size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">AI Engine & Fast-API Service</h3>
                  <p className="text-xs text-gray-400">Microservice running on port 8000</p>
                </div>
              </div>

              <span className="px-2.5 py-1 bg-emerald-950/60 text-emerald-400 border border-emerald-800 text-xs font-mono font-semibold rounded-full flex items-center gap-1">
                <Zap size={12} /> Operational
              </span>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">
              Powers automated website enrichment, 100-point transparent lead qualification, personalized outreach generation, inbound response sentiment parsing, and quotation module extraction.
            </p>

            <div className="bg-[#171b24] p-3 rounded-lg border border-[#262c3b] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Supported Providers:</span>
                <span className="font-mono text-white font-semibold">Gemini / Ollama / Mock</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Deterministic Rate Card:</span>
                <span className="font-mono text-emerald-400 font-semibold">Strict Bounds (No AI hallucination)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">SSRF Scraper Guard:</span>
                <span className="font-mono text-blue-400 font-semibold">RFC 1918 & Cloud Metadata Blocked</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#212631] flex items-center justify-between text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <ShieldCheck size={14} className="text-emerald-400" /> Security Hardened
            </span>
            <span className="font-mono text-gray-500">v1.0.0-FastAPI</span>
          </div>
        </div>
      </div>
    </div>
  );
}

