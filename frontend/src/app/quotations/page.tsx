'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Download,
  CheckCircle2,
  Clock,
  Sparkles,
  Layers,
  ChevronRight,
  Loader2,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import { api, Quotation, Lead } from '@/lib/api';

const STATUS_OPTIONS = ['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'];

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [leadId, setLeadId] = useState<number | ''>('');
  const [clientName, setClientName] = useState('Acme HealthTech');
  const [projectBrief, setProjectBrief] = useState(
    'We need a complete FHIR-compliant medical records portal with patient timeline, document OCR processing, and doctor consultation scheduling with real-time video.'
  );
  const [serviceType, setServiceType] = useState('Full-Stack Web & SaaS Application Engineering');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [quotes, leadRes] = await Promise.all([
        api.getAllQuotations(),
        api.searchLeads({ size: 100 })
      ]);
      setQuotations(quotes || []);
      setLeads(leadRes.content || []);
      if (quotes && quotes.length > 0 && !selectedQuote) {
        setSelectedQuote(quotes[0]);
      }
    } catch (err) {
      console.error('Failed to load quotations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGenerating(true);
      const created = await api.generateQuotation(
        leadId ? Number(leadId) : null,
        clientName,
        projectBrief,
        serviceType
      );
      setQuotations([created, ...quotations]);
      setSelectedQuote(created);
      setShowModal(false);
      alert(`Executive Proposal ${created.quotationNumber} generated successfully!`);
    } catch (err: any) {
      alert(`Proposal generation failed: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusUpdate = async (quoteId: number, status: string) => {
    try {
      const updated = await api.updateQuotationStatus(quoteId, status);
      setQuotations(quotations.map((q) => (q.id === quoteId ? updated : q)));
      if (selectedQuote?.id === quoteId) {
        setSelectedQuote(updated);
      }
    } catch (err: any) {
      alert(`Status update failed: ${err.message}`);
    }
  };

  const totalPipeline = quotations.reduce((acc, q) => acc + (q.totalAmount || 0), 0);
  const acceptedValue = quotations
    .filter((q) => q.status === 'ACCEPTED')
    .reduce((acc, q) => acc + (q.totalAmount || 0), 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="text-blue-400" size={20} /> Commercial Quotations & Proposals
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Deterministic rate-card pricing, AI scope extraction, and binary branded PDF generation.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all"
        >
          <Plus size={16} /> Generate Proposal
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-4">
          <span className="text-gray-500 block text-xs">Total Proposals Drafted</span>
          <div className="text-xl font-bold font-mono text-white mt-0.5">{quotations.length}</div>
        </div>

        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-4">
          <span className="text-gray-500 block text-xs">Total Proposal Value</span>
          <div className="text-xl font-bold font-mono text-blue-400 mt-0.5">
            ₹{totalPipeline.toLocaleString()}
          </div>
        </div>

        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-4">
          <span className="text-gray-500 block text-xs">Closed / Won Revenue</span>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
            ₹{acceptedValue.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Split Viewer */}
      {loading ? (
        <div className="py-20 text-center text-xs text-gray-500">Loading commercial proposals...</div>
      ) : quotations.length === 0 ? (
        <div className="bg-[#11141a] border border-[#212631] rounded-xl p-12 text-center text-xs text-gray-400">
          No quotations generated yet. Click "Generate Proposal" to parse a project brief.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Quotations List */}
          <div className="lg:col-span-5 bg-[#11141a] border border-[#212631] rounded-xl divide-y divide-[#212631] overflow-hidden flex flex-col">
            <div className="p-3 bg-[#171b24] text-xs font-semibold text-gray-300">
              Proposals ({quotations.length})
            </div>

            <div className="overflow-y-auto max-h-[600px] divide-y divide-[#212631]">
              {quotations.map((quote) => {
                const isSelected = selectedQuote?.id === quote.id;
                return (
                  <div
                    key={quote.id}
                    onClick={() => setSelectedQuote(quote)}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#1b202c]' : 'hover:bg-[#151921]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono font-bold text-blue-400">
                        {quote.quotationNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          quote.status === 'ACCEPTED'
                            ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                            : quote.status === 'SENT'
                            ? 'bg-blue-950/60 text-blue-400 border border-blue-800'
                            : 'bg-amber-950/60 text-amber-400 border border-amber-800'
                        }`}
                      >
                        {quote.status}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-white truncate">{quote.clientName}</div>
                    <div className="text-xs text-gray-400 truncate mt-0.5">{quote.projectTitle}</div>

                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-emerald-400">
                        ₹{quote.totalAmount?.toLocaleString()}
                      </span>
                      <span className="text-[11px] font-mono text-gray-500">
                        {quote.estimatedWeeks} wks ({quote.totalEstimatedHours}h)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quotation Details */}
          <div className="lg:col-span-7 bg-[#11141a] border border-[#212631] rounded-xl p-6 space-y-6">
            {selectedQuote ? (
              <div className="space-y-6">
                {/* Header Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#212631] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-blue-400">
                        {selectedQuote.quotationNumber}
                      </span>
                      <select
                        value={selectedQuote.status}
                        onChange={(e) => handleStatusUpdate(selectedQuote.id, e.target.value)}
                        className="px-2 py-0.5 bg-[#171b24] border border-[#262c3b] rounded text-[11px] font-semibold text-gray-300"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <h2 className="text-lg font-bold text-white mt-1">{selectedQuote.projectTitle}</h2>
                    <div className="text-xs text-gray-400">Client: {selectedQuote.clientName}</div>
                  </div>

                  <a
                    href={api.getQuotationPdfUrl(selectedQuote.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition-all shrink-0"
                  >
                    <Download size={14} /> Download PDF
                  </a>
                </div>

                {/* Executive Summary */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                    Executive Summary
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed bg-[#171b24] p-3 rounded-lg border border-[#262c3b]">
                    {selectedQuote.executiveSummary}
                  </p>
                </div>

                {/* Modules & Line Items */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Scope of Work & Deliverables
                  </h3>
                  <div className="border border-[#212631] rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#171b24] text-gray-400 border-b border-[#212631]">
                        <tr>
                          <th className="p-2.5 font-medium">Module</th>
                          <th className="p-2.5 font-medium">Description</th>
                          <th className="p-2.5 font-medium text-right">Hours</th>
                          <th className="p-2.5 font-medium text-right">Rate</th>
                          <th className="p-2.5 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#212631] text-gray-300">
                        {(selectedQuote.items || []).map((item, idx) => (
                          <tr key={idx} className="hover:bg-[#151921]">
                            <td className="p-2.5 font-semibold text-white">{item.moduleName}</td>
                            <td className="p-2.5 text-gray-400 text-[11px]">{item.description}</td>
                            <td className="p-2.5 text-right font-mono">{item.estimatedHours}h</td>
                            <td className="p-2.5 text-right font-mono">₹{item.hourlyRate}</td>
                            <td className="p-2.5 text-right font-mono font-semibold text-emerald-400">
                              ₹{item.lineTotal?.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Commercial Summary Banner */}
                <div className="bg-[#121620] border border-blue-900/40 p-4 rounded-xl flex items-center justify-between">
                  <div className="text-xs space-y-0.5">
                    <div className="text-gray-400">
                      Total Hours: <span className="font-mono text-white">{selectedQuote.totalEstimatedHours} hrs</span>
                    </div>
                    <div className="text-gray-400">
                      Timeline: <span className="font-mono text-white">{selectedQuote.estimatedWeeks} weeks</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-mono text-gray-400">Grand Total</span>
                    <div className="text-2xl font-bold font-mono text-emerald-400">
                      ₹{selectedQuote.totalAmount?.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-xs text-gray-500">
                Select a proposal to review line items, terms and download PDF.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Proposal Generation Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#212631] rounded-2xl p-6 max-w-lg w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Generate AI Quotation & Proposal</h3>
            <p className="text-xs text-gray-400 mb-4">
              AI decomposes the project brief into architectural modules, applies verified hourly rates, and builds an executive quote.
            </p>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Associate With Lead (Optional)</label>
                <select
                  value={leadId}
                  onChange={(e) => {
                    setLeadId(e.target.value ? Number(e.target.value) : '');
                    const found = leads.find((l) => l.id === Number(e.target.value));
                    if (found) setClientName(found.businessName);
                  }}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                >
                  <option value="">-- Standalone Prospect --</option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.businessName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Client / Company Name</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Primary Service Offering</label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                >
                  <option value="Full-Stack Web & SaaS Application Engineering">Full-Stack Web & SaaS Application Engineering</option>
                  <option value="Backend Systems, API Engineering & Distributed Architecture">Backend Systems & API Engineering</option>
                  <option value="AI-Powered Document Processing & Intelligent Automation">AI-Powered Document Processing & Automation</option>
                  <option value="Quantitative Research, Data Engineering & Analytics Tooling">Quantitative Research & Data Tooling</option>
                  <option value="MVP Design & Rapid Prototyping for Startups">MVP Design & Rapid Prototyping</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Project Brief / Client Scope</label>
                <textarea
                  required
                  rows={4}
                  value={projectBrief}
                  onChange={(e) => setProjectBrief(e.target.value)}
                  className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                />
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
                  disabled={generating}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  {generating ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Structuring Proposal...
                    </>
                  ) : (
                    'Generate Proposal'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

