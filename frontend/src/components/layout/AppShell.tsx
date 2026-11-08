'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Compass,
  Users,
  Sparkles,
  Target,
  Send,
  Inbox,
  Clock,
  FileText,
  DollarSign,
  BarChart3,
  Layers,
  Settings,
  Menu,
  X,
  Search,
  LogOut,
  Mail,
  ShieldCheck,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';

const NAV_ITEMS = [
  { label: 'Overview', href: '/', icon: LayoutDashboard },
  { label: 'Lead Discovery', href: '/discovery', icon: Compass },
  { label: 'All Leads', href: '/leads', icon: Users },
  { label: 'AI Qualification', href: '/qualification', icon: Sparkles },
  { label: 'Campaigns', href: '/campaigns', icon: Target },
  { label: 'Outreach', href: '/outreach', icon: Send },
  { label: 'Inbox', href: '/inbox', icon: Inbox },
  { label: 'Follow-ups', href: '/followups', icon: Clock },
  { label: 'Quotations', href: '/quotations', icon: FileText },
  { label: 'Services & Pricing', href: '/services', icon: DollarSign },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Integrations', href: '/integrations', icon: Layers },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [gmailConnected, setGmailConnected] = useState(true);
  const [quota, setQuota] = useState({ sent: 0, limit: 5 });

  useEffect(() => {
    if (pathname === '/login' || pathname === '/register') return;

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) {
      window.location.href = '/login';
      return;
    }

    api.getGoogleStatus()
      .then((st) => setGmailConnected(st.connected))
      .catch(() => setGmailConnected(true));

    api.getDashboardOverview()
      .then((ov) => setQuota((prev) => ({ ...prev, sent: ov.outreachSent })))
      .catch(() => {});
  }, [pathname]);

  // Auth pages bypass shell
  if (pathname === '/login' || pathname === '/register') {
    return <main>{children}</main>;
  }

  return (
    <div className="flex h-screen bg-[#090b0e] text-[#f3f4f6] overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } transition-all duration-200 border-r border-[#212631] bg-[#11141a] flex flex-col z-30 shrink-0`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#212631]">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20 shrink-0">
              ST
            </div>
            {sidebarOpen && (
              <div className="truncate">
                <div className="text-sm font-semibold tracking-tight text-white leading-tight">STUDIO TIWARI</div>
                <div className="text-[10px] uppercase font-mono tracking-wider text-blue-400">AI Leads Assistant</div>
              </div>
            )}
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-gray-400 hover:text-white p-1 rounded-md hover:bg-[#1f2430] transition-colors"
            aria-label="Toggle Sidebar"
          >
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-[#171b24]'
                }`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon size={18} className={isActive ? 'text-blue-400' : 'text-gray-400'} />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="p-3 border-t border-[#212631] bg-[#0e1117]">
          {sidebarOpen ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <div className="w-7 h-7 rounded-full bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-xs font-semibold text-indigo-300">
                  TT
                </div>
                <div className="truncate">
                  <div className="text-xs font-medium text-gray-200 truncate">{user?.fullName || 'Tanay Tiwari'}</div>
                  <div className="text-[10px] text-gray-400 truncate">{user?.email || 'admin@studio-tiwari.dev'}</div>
                </div>
              </div>
              <button
                onClick={logout}
                className="text-gray-400 hover:text-red-400 p-1 rounded hover:bg-gray-800"
                title="Log out"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <button
              onClick={logout}
              className="w-full flex justify-center text-gray-400 hover:text-red-400 py-1"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-[#212631] bg-[#11141a]/80 backdrop-blur px-6 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-4 flex-1 max-w-md">
            <div className="relative w-full">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search leads, domains, or campaigns..."
                className="w-full bg-[#181c26] border border-[#212631] rounded-lg pl-9 pr-4 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Daily Quota Guardrail */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#181c26] border border-[#212631] rounded-full text-xs font-mono text-gray-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Daily Outreach:</span>
              <span className="font-semibold text-white">{quota.sent}/{quota.limit}</span>
            </div>

            {/* Gmail Connection Status */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-[#181c26] border border-[#212631] rounded-full text-xs text-gray-300">
              <Mail size={13} className={gmailConnected ? 'text-emerald-400' : 'text-amber-400'} />
              <span className="hidden md:inline">Gmail:</span>
              <span className={`font-medium ${gmailConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
                {gmailConnected ? 'Authorized' : 'Action Needed'}
              </span>
            </div>

            {/* AI Engine Status */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-600/10 border border-blue-500/20 rounded-full text-xs text-blue-400">
              <Sparkles size={13} />
              <span className="hidden md:inline font-mono">AI Provider:</span>
              <span className="font-semibold">FastAPI Engine</span>
            </div>
          </div>
        </header>

        {/* Page Body Viewport */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#090b0e]">
          {children}
        </main>
      </div>
    </div>
  );
}

