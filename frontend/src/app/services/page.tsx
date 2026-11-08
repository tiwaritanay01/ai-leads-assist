'use client';

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Edit2,
  CheckCircle2,
  Code,
  Layers,
  Sparkles,
  Database,
  ExternalLink,
  Award,
  Loader2
} from 'lucide-react';
import { api, ServiceOffering, ServicePricing, ProjectPortfolio } from '@/lib/api';

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [projects, setProjects] = useState<ProjectPortfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPricing, setEditingPricing] = useState<ServicePricing | null>(null);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [srvs, prjs] = await Promise.all([
        api.getServices(),
        api.getProjects()
      ]);
      setServices(srvs || []);
      setProjects(prjs || []);
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (service: ServiceOffering) => {
    if (service.pricing) {
      setEditingPricing({ ...service.pricing });
      setEditingServiceId(service.id);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPricing || !editingServiceId) return;
    try {
      setSaving(true);
      const updated = await api.updateServicePricing(editingServiceId, editingPricing);
      setServices(
        services.map((s) => (s.id === editingServiceId ? { ...s, pricing: updated } : s))
      );
      setEditingServiceId(null);
      setEditingPricing(null);
      alert('Service pricing rate-card updated successfully.');
    } catch (err: any) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <DollarSign className="text-emerald-400" size={20} /> Service Catalogue & Deterministic Rate Cards
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Master service offerings, milestone templates, and commercial boundaries. The AI Quotation Engine pulls rates directly from here.
        </p>
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-gray-500">Loading service catalogue...</div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-gray-200">Active Service Offerings ({services.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="bg-[#11141a] border border-[#212631] rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono uppercase bg-blue-950/60 text-blue-400 border border-blue-800 px-2 py-0.5 rounded">
                      Studio Tiwari Core
                    </span>
                    <button
                      onClick={() => handleEdit(service)}
                      className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1"
                    >
                      <Edit2 size={12} /> Edit Pricing
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-white">{service.name}</h3>
                  <p className="text-xs text-gray-300 mt-1 leading-relaxed">{service.description}</p>

                  <div className="mt-3 text-[11px] text-gray-400 font-mono">
                    <span className="text-gray-500">Stack: </span>
                    <span className="text-gray-300">{service.technologies}</span>
                  </div>
                </div>

                {service.pricing && (
                  <div className="bg-[#171b24] p-3.5 rounded-lg border border-[#262c3b] grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] font-mono text-gray-500 block">PRICE RANGE</span>
                      <span className="font-mono font-semibold text-emerald-400">
                        ₹{(service.pricing.minPrice / 1000).toFixed(0)}k - ₹{(service.pricing.maxPrice / 1000).toFixed(0)}k
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-gray-500 block">EST. DURATION</span>
                      <span className="text-white font-medium">{service.pricing.estimatedDuration}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-gray-500 block">HOURLY RATE</span>
                      <span className="font-mono text-blue-400 font-semibold">
                        ₹{service.pricing.hourlyRevisionRate}/h
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Verified Evidence Projects */}
      <div className="space-y-4 pt-4 border-t border-[#212631]">
        <div>
          <h2 className="text-sm font-semibold text-gray-200">Verified Evidence & Portfolio Case Studies</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Only verified projects from GitHub repositories are cited in automated outreach drafts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((proj) => (
            <div key={proj.id} className="bg-[#11141a] border border-[#212631] rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Award size={14} className="text-blue-400" /> {proj.title}
                </span>
                {proj.repositoryUrl && (
                  <a
                    href={proj.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                  >
                    GitHub <ExternalLink size={11} />
                  </a>
                )}
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">{proj.description}</p>
              <div className="pt-2 text-[11px] text-gray-400 font-mono">
                <span className="text-gray-500">Stack: </span>
                <span className="text-gray-300">{proj.techStack}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Pricing Modal */}
      {editingPricing && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#11141a] border border-[#212631] rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-white mb-1">Edit Rate Card Pricing</h3>
            <p className="text-xs text-gray-400 mb-4">
              Configure baseline figures applied during AI quotation calculations.
            </p>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Minimum Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingPricing.minPrice}
                    onChange={(e) =>
                      setEditingPricing({ ...editingPricing, minPrice: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Maximum Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingPricing.maxPrice}
                    onChange={(e) =>
                      setEditingPricing({ ...editingPricing, maxPrice: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Hourly Revision Rate (₹)</label>
                  <input
                    type="number"
                    required
                    value={editingPricing.hourlyRevisionRate}
                    onChange={(e) =>
                      setEditingPricing({
                        ...editingPricing,
                        hourlyRevisionRate: Number(e.target.value)
                      })
                    }
                    className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Est. Duration</label>
                  <input
                    type="text"
                    required
                    value={editingPricing.estimatedDuration}
                    onChange={(e) =>
                      setEditingPricing({
                        ...editingPricing,
                        estimatedDuration: e.target.value
                      })
                    }
                    className="w-full px-3 py-2 bg-[#171b24] border border-[#262c3b] rounded-lg text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPricing(null)}
                  className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : 'Save Rate Card'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

