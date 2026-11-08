const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export interface LeadContact {
  id: number;
  contactName?: string;
  contactTitle?: string;
  email?: string;
  phone?: string;
  provenance?: string;
  primaryContact: boolean;
}

export interface LeadEvidence {
  id: number;
  category: string;
  title: string;
  observation: string;
  evidenceUrl?: string;
  confidence: string;
  suggestedService?: string;
  observedAt: string;
}

export interface LeadScoreBreakdown {
  id: number;
  criterion: string;
  weight: number;
  score: number;
  weightedScore: number;
  rationale: string;
}

export interface LeadActivity {
  id: number;
  action: string;
  description: string;
  timestamp: string;
}

export interface Lead {
  id: number;
  businessName: string;
  website?: string;
  industry?: string;
  country?: string;
  city?: string;
  businessDescription?: string;
  primaryEmail?: string;
  primaryPhone?: string;
  contactPageUrl?: string;
  source: string;
  leadStatus: string;
  qualificationScore: number;
  qualificationPriority: 'HIGH' | 'MEDIUM' | 'LOW';
  scoreOverridden: boolean;
  originalAiScore?: number;
  suggestedService?: string;
  outreachAngle?: string;
  tags?: string;
  notes?: string;
  estimatedPipelineValue: number;
  discoveryTimestamp: string;
  lastEnrichmentTimestamp?: string;
  createdAt: string;
  updatedAt: string;
  contacts?: LeadContact[];
  evidence?: LeadEvidence[];
  scoreBreakdown?: LeadScoreBreakdown[];
  activities?: LeadActivity[];
}

export interface DiscoveryCampaign {
  id: number;
  name: string;
  targetIndustry: string;
  geographicTarget: string;
  businessType?: string;
  targetCompanySize?: string;
  serviceOffered: string;
  searchKeywords?: string;
  maxResults: number;
  status: string;
  leadsFound: number;
  executionLog?: string;
  createdAt: string;
}

export interface EmailMessage {
  id: number;
  recipientEmail: string;
  subject: string;
  bodyText: string;
  status: string;
  gmailDraftId?: string;
  gmailMessageId?: string;
  gmailThreadId?: string;
  followUpNumber: number;
  sentAt?: string;
  createdAt: string;
}

export interface InboxThread {
  id: number;
  threadId: string;
  subject: string;
  senderEmail: string;
  snippet?: string;
  aiCategory: string;
  confidence: number;
  aiReasoning?: string;
  suggestedReplyDraft?: string;
  isRead: boolean;
  lastMessageTimestamp: string;
}

export interface FollowUpJob {
  id: number;
  followUpNumber: number;
  scheduledFor: string;
  status: string;
  createdAt: string;
}

export interface QuotationItem {
  id: number;
  moduleName: string;
  description: string;
  estimatedHours: number;
  hourlyRate: number;
  lineTotal: number;
  complexity: string;
}

export interface Quotation {
  id: number;
  quotationNumber: string;
  clientName: string;
  clientCompany?: string;
  clientEmail?: string;
  projectTitle: string;
  executiveSummary: string;
  functionalRequirements?: string;
  nonFunctionalRequirements?: string;
  status: string;
  totalAmount: number;
  currency: string;
  estimatedWeeks: number;
  totalEstimatedHours: number;
  pricingModel: string;
  paymentTerms?: string;
  exclusions?: string;
  assumptions?: string;
  termsAndConditions?: string;
  issueDate: string;
  validUntil: string;
  createdAt: string;
  items?: QuotationItem[];
}

export interface ServicePricing {
  id: number;
  minPrice: number;
  maxPrice: number;
  pricingModel: string;
  estimatedDuration: string;
  complexityMultiplier: number;
  includedDeliverables?: string;
  exclusions?: string;
  paymentMilestones?: string;
  hourlyRevisionRate: number;
}

export interface ServiceOffering {
  id: number;
  name: string;
  description: string;
  technologies: string;
  active: boolean;
  pricing?: ServicePricing;
}

export interface ProjectPortfolio {
  id: number;
  title: string;
  description: string;
  techStack: string;
  capabilitiesEmphasized: string;
  repositoryUrl?: string;
}

export interface BusinessProfile {
  id: number;
  developerName: string;
  businessName: string;
  corePositioning: string;
  supportingPositioning: string;
  publicEmail: string;
  publicPhone?: string;
  websiteUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  currency: string;
}

export interface DashboardOverview {
  totalLeads: number;
  qualifiedLeads: number;
  highPriorityLeads: number;
  outreachSent: number;
  repliesReceived: number;
  interestedProspects: number;
  activeQuotations: number;
  wonOpportunities: number;
  estimatedPipelineValue: number;
  wonRevenue: number;
  statusDistribution: Record<string, number>;
  priorityDistribution: Record<string, number>;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp: string;
}

// Token Helpers
export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
}

export function setToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
  }
}

export function removeToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, { ...options, headers });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401 && typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        removeToken();
        window.location.href = '/login';
      }
      throw new Error(data.message || `Request failed with status ${res.status}`);
    }
    return data.data !== undefined ? data.data : data;
  } catch (err: any) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Auth
  login: (body: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request<User>('/auth/me'),

  // Leads CRM
  searchLeads: (params: Record<string, any> = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.append(k, String(v));
    });
    return request<{ content: Lead[]; totalElements: number; totalPages: number }>(`/leads?${q.toString()}`);
  },
  getLead: (id: number) => request<Lead>(`/leads/${id}`),
  createLead: (lead: Partial<Lead>) => request<Lead>('/leads', { method: 'POST', body: JSON.stringify(lead) }),
  updateLead: (id: number, lead: Partial<Lead>) => request<Lead>(`/leads/${id}`, { method: 'PUT', body: JSON.stringify(lead) }),
  updateLeadStatus: (id: number, status: string) => request<Lead>(`/leads/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  enrichLead: (id: number) => request<Lead>(`/leads/${id}/enrich`, { method: 'POST' }),
  qualifyLead: (id: number) => request<Lead>(`/leads/${id}/qualify`, { method: 'POST' }),
  overrideScore: (id: number, score: number, priority: string, rationale: string) =>
    request<Lead>(`/leads/${id}/override-score`, { method: 'POST', body: JSON.stringify({ score, priority, rationale }) }),
  deleteLead: (id: number) => request<void>(`/leads/${id}`, { method: 'DELETE' }),

  // Discovery
  runDiscoveryCampaign: (campaign: any) => request<DiscoveryCampaign>('/discovery/campaigns', { method: 'POST', body: JSON.stringify(campaign) }),
  listDiscoveryCampaigns: () => request<DiscoveryCampaign[]>('/discovery/campaigns'),
  uploadCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = getToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE_URL}/discovery/import-csv`, { method: 'POST', headers, body: formData });
    return (await res.json()).data;
  },

  // Outreach & Gmail
  generateOutreachDraft: (leadId: number, tone?: string, portfolioProject?: string) =>
    request<EmailMessage>(`/outreach/leads/${leadId}/generate`, { method: 'POST', body: JSON.stringify({ tone, portfolio_project: portfolioProject }) }),
  syncToGmailDraft: (msgId: number) => request<EmailMessage>(`/outreach/messages/${msgId}/create-draft`, { method: 'POST' }),
  sendOutreachEmail: (msgId: number) => request<EmailMessage>(`/outreach/messages/${msgId}/send`, { method: 'POST' }),
  getAllOutreachMessages: () => request<EmailMessage[]>('/outreach/messages'),
  getLeadMessages: (leadId: number) => request<EmailMessage[]>(`/outreach/leads/${leadId}/messages`),
  suppressEmail: (email: string, reason?: string) => request<void>('/outreach/suppress', { method: 'POST', body: JSON.stringify({ email, reason }) }),

  // Gmail OAuth
  getGoogleConnectUrl: () => request<{ url: string; mockMode: string }>('/integrations/google/connect-url'),
  getGoogleStatus: () => request<{ connected: boolean; mockMode: boolean; provider: string }>('/integrations/google/status'),
  disconnectGoogle: () => request<void>('/integrations/google/disconnect', { method: 'POST' }),

  // Inbox & Follow-ups
  getInboxThreads: () => request<InboxThread[]>('/inbox/threads'),
  simulateReply: (body: any) => request<InboxThread>('/inbox/simulate-reply', { method: 'POST', body: JSON.stringify(body) }),
  markThreadRead: (id: number) => request<InboxThread>(`/inbox/threads/${id}/read`, { method: 'PATCH' }),
  getFollowUps: () => request<FollowUpJob[]>('/followups'),
  cancelFollowUp: (id: number) => request<FollowUpJob>(`/followups/${id}/cancel`, { method: 'PATCH' }),

  // Quotations
  generateQuotation: (leadId: number | null, clientName: string, projectBrief: string, serviceType: string) =>
    request<Quotation>('/quotations/generate', { method: 'POST', body: JSON.stringify({ leadId, clientName, projectBrief, serviceType }) }),
  getAllQuotations: () => request<Quotation[]>('/quotations'),
  getQuotation: (id: number) => request<Quotation>(`/quotations/${id}`),
  updateQuotationStatus: (id: number, status: string) => request<Quotation>(`/quotations/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getQuotationPdfUrl: (id: number) => `${API_BASE_URL}/quotations/${id}/pdf`,

  // Business & Knowledge Base
  getBusinessProfile: () => request<BusinessProfile>('/business/profile'),
  updateBusinessProfile: (p: Partial<BusinessProfile>) => request<BusinessProfile>('/business/profile', { method: 'PUT', body: JSON.stringify(p) }),
  getServices: () => request<ServiceOffering[]>('/business/services'),
  updateServicePricing: (serviceId: number, pricing: Partial<ServicePricing>) =>
    request<ServicePricing>(`/business/pricing/${serviceId}`, { method: 'PUT', body: JSON.stringify(pricing) }),
  getProjects: () => request<ProjectPortfolio[]>('/business/projects'),

  // Analytics & Settings
  getDashboardOverview: () => request<DashboardOverview>('/analytics/overview'),
  getSettings: () => request<any>('/settings'),
  updateSettings: (s: any) => request<any>('/settings', { method: 'PUT', body: JSON.stringify(s) }),
};

