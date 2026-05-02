/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Inbox, 
  Send, 
  Clock, 
  Trash2, 
  Search, 
  Filter, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  MessageSquare,
  ChevronRight,
  RefreshCw,
  Archive,
  Star,
  Mail,
  Forward,
  MoreVertical,
  ArrowLeft,
  X,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_EMAILS, POTENTIAL_INCOMING_EMAILS } from './data';
import { Email, AIAnalysis } from './types';
import { analyzeSupportEmail } from './services/geminiService';
import { useEffect, useRef } from 'react';

interface EmailListItemProps {
  email: Email;
  selected: boolean;
  onClick: () => void;
  key?: React.Key;
}

function EmailListItem({ 
  email, 
  selected, 
  multiSelected,
  onClick, 
  onToggleStar,
  onToggleSelect
}: EmailListItemProps & { 
  onToggleStar: (e: React.MouseEvent) => void,
  multiSelected: boolean,
  onToggleSelect: (e: React.MouseEvent) => void
}) {
  return (
    <div className="relative group">
      <div 
        onClick={onToggleSelect}
        className={`absolute left-3 top-1/2 -translate-y-1/2 z-10 w-4 h-4 border rounded transition-all flex items-center justify-center cursor-pointer
          ${multiSelected ? 'bg-blue-500 border-blue-500' : 'border-white/20 bg-white/5 opacity-0 group-hover:opacity-100 h-0 group-hover:h-4 overflow-hidden'}
        `}
      >
        {multiSelected && <div className="w-2 h-2 bg-white rounded-sm" />}
      </div>
      
      <button 
        onClick={onClick}
        className={`w-full p-4 pl-10 border-b border-white/5 text-left transition-all relative
          ${selected ? 'bg-[#1a1e25]' : 'hover:bg-white/[0.02]'}
          ${multiSelected ? 'bg-blue-500/5' : ''}
        `}
      >
        {selected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 shadow-[2px_0_10px_rgba(59,130,246,0.3)]" />}
      <div className="flex justify-between items-start mb-1 text-xs">
        <div className="flex items-center gap-2 overflow-hidden flex-1">
          {!email.read && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
          <span className={`tracking-tight truncate ${!email.read ? 'font-semibold text-white' : 'font-medium text-[#c0c4cc]'}`}>
            {email.sender}
          </span>
        </div>
        <div className="flex items-center gap-2 ml-2">
          <span className="text-[10px] text-[#555c66] tabular-nums whitespace-nowrap shrink-0">{email.timestamp}</span>
          <div 
            onClick={onToggleStar}
            className={`p-1 rounded hover:bg-white/10 transition-all ${email.starred ? 'text-amber-400' : 'text-[#333] group-hover:text-[#555c66]'}`}
          >
            <Star className={`w-3 h-3 ${email.starred ? 'fill-current' : ''}`} />
          </div>
        </div>
      </div>
      <div className={`text-[12px] truncate mb-1.5 ${!email.read ? 'text-[#f0f2f5]' : 'text-[#8b9099]'}`}>
        {email.subject}
      </div>
      <div className="flex items-center gap-2">
        {email.analysis ? (
          <div className="flex gap-1.5">
            <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
              {email.analysis.category}
            </span>
            <span className={`text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md ${getPriorityColor(email.analysis.priority).replace('bg-', 'bg-opacity-10 ')} border border-opacity-20`}>
              {email.analysis.priority}
            </span>
          </div>
        ) : (
          <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-[#1a1e25] text-[#555c66] border border-white/5 flex items-center gap-1.5">
            <RefreshCw className="w-2 h-2 animate-spin text-blue-400" />
            AI Processing
          </span>
        )}
      </div>
    </button>
    </div>
  );
}

interface NavIconProps {
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}

function NavIcon({ icon, active, onClick }: NavIconProps) {
  return (
    <button 
      onClick={onClick}
      className={`p-3 rounded-xl transition-all duration-200 group relative
        ${active ? 'bg-blue-500/10 text-blue-400' : 'text-[#555c66] hover:text-white hover:bg-white/5'}
      `}
    >
      {icon}
      {active && <motion.div layoutId="nav-pill" className="absolute left-[-4px] top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-full" />}
    </button>
  );
}

interface MetricCellProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  color?: string;
}

function MetricCell({ label, value, icon, color = 'text-[#f0f2f5]' }: MetricCellProps) {
  return (
    <div className="bg-[#1a1e25] border border-white/5 rounded-xl p-3">
      <div className="flex items-center gap-1.5 text-[#555c66] mb-1">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
      </div>
      <div className={`text-xs font-semibold ${color}`}>{value}</div>
    </div>
  );
}

interface LoadingCardProps {
  label: string;
  progress: number;
}

function LoadingCard({ label, progress }: LoadingCardProps) {
  return (
    <div className="bg-[#1a1e25] border border-white/5 rounded-xl p-4 overflow-hidden relative">
      <div className="flex items-center gap-3 mb-3">
        <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
        <span className="text-xs text-[#8b9099]">{label}</span>
      </div>
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-blue-500" 
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent -translate-x-full animate-shimmer" />
    </div>
  );
}

function getPriorityColor(p: string) {
  switch(p) {
    case 'High': return 'text-red-400 border-red-400 bg-red-400';
    case 'Medium': return 'text-orange-400 border-orange-400 bg-orange-400';
    case 'Low': return 'text-emerald-400 border-emerald-400 bg-emerald-400';
    default: return 'text-[#8b9099] border-white/5 bg-white/5';
  }
}

function DashboardStat({ label, value, sub, icon }: { label: string, value: string, sub: string, icon: React.ReactNode }) {
  return (
    <div className="bg-[#13161b] border border-white/5 p-6 rounded-[28px] shadow-2xl">
      <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-4">
        {icon}
      </div>
      <div className="text-3xl font-black text-white mb-1 tabular-nums">{value}</div>
      <div className="text-xs font-bold text-[#555c66] uppercase tracking-widest">{label}</div>
      <div className="text-[10px] text-[#333] mt-2 italic">{sub}</div>
    </div>
  );
}

function ProgressRow({ label, percent, color }: { label: string, percent: number, color: string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold tracking-tight">
        <span className="text-[#8b9099]">{label}</span>
        <span className="text-white">{percent}%</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className={`h-full ${color} rounded-full`}
        />
      </div>
    </div>
  );
}

function SentimentBar({ label, height, color, border }: { label: string, height: string, color: string, border: string }) {
  return (
    <div className="flex-1 flex flex-col items-center gap-3 h-full">
      <div className="flex-1 w-full flex items-end">
        <motion.div 
          initial={{ height: 0 }}
          animate={{ height }}
          transition={{ duration: 1.5, ease: 'backOut' }}
          className={`w-full ${color} border-t-2 ${border} rounded-t-2xl relative group`}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </motion.div>
      </div>
      <span className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest">{label}</span>
    </div>
  );
}

function FilterButton({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`text-[11px] whitespace-nowrap px-3 py-1 rounded-full border transition-all
        ${active 
          ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
          : 'bg-[#1a1e25] text-[#8b9099] border-white/5 hover:border-white/10 hover:text-white'}
      `}
    >
      {label}
    </button>
  );
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [source, setSource] = useState<'gmail' | 'outlook' | 'demo' | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showDashboard, setShowDashboard] = useState(false);
  const [emails, setEmails] = useState<Email[]>(MOCK_EMAILS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [multiSelectedIds, setMultiSelectedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState('inbox');
  const [editedReply, setEditedReply] = useState('');
  const [ccRecipient, setCcRecipient] = useState('');
  const [bccRecipient, setBccRecipient] = useState('');
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [showSimulateModal, setShowSimulateModal] = useState(false);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [forwardRecipient, setForwardRecipient] = useState('');
  const [simFormData, setSimFormData] = useState({ sender: '', email: '', subject: '', body: '' });
  const incomingRef = useRef(0);

  const selectedEmail = useMemo(() => 
    emails.find(e => e.id === selectedId) || null
  , [selectedId, emails]);

  // OAuth message listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        setSource(event.data.source);
        setIsLoggedIn(true);
        setIsLoggingIn(false);
        fetchRealEmails();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const fetchRealEmails = async () => {
    try {
      const response = await fetch('/api/emails');
      if (response.ok) {
        const data = await response.json();
        setEmails(data);
        
        // Auto-analyze newly fetched unread emails
        data.forEach(async (email: Email) => {
          if (!email.analysis) {
            try {
              const analysis = await analyzeSupportEmail(email);
              setEmails(prev => prev.map(e => e.id === email.id ? { ...e, analysis } : e));
            } catch (err) {
              console.error("Auto-analysis failed for email:", email.id, err);
            }
          }
        });
      }
    } catch (error) {
      console.error("Failed to fetch real emails:", error);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    setIsLoggedIn(false);
    setSource(null);
    setEmails(MOCK_EMAILS);
  };

  // Simulation effect
  useEffect(() => {
    if (!isLoggedIn) return;

    const interval = setInterval(async () => {
      const nextIndex = incomingRef.current;
      if (nextIndex >= POTENTIAL_INCOMING_EMAILS.length) {
        clearInterval(interval);
        return;
      }

      const partial = POTENTIAL_INCOMING_EMAILS[nextIndex];
      const newEmail: Email = {
        id: `incoming-${Date.now()}`,
        sender: partial.sender || 'Unknown',
        email: partial.email || 'unknown@example.com',
        subject: partial.subject || 'No Subject',
        body: partial.body || '',
        timestamp: 'Just now',
        read: false,
        initials: partial.initials || 'UN',
        color: partial.color || 'bg-slate-500',
      };

      // Add to state immediately
      setEmails(prev => [newEmail, ...prev]);
      incomingRef.current = nextIndex + 1;

      // Auto-analyze
      try {
        const analysis = await analyzeSupportEmail(newEmail);
        setEmails(prev => prev.map(e => 
          e.id === newEmail.id ? { ...e, analysis } : e
        ));
      } catch (err) {
        console.error("Auto-analysis failed for new email:", err);
      }
    }, 35000); // New email every 35 seconds

    return () => clearInterval(interval);
  }, [isLoggedIn]);

  const handleSimulateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `manual-${Date.now()}`;
    const newEmail: Email = {
      id: newId,
      sender: simFormData.sender || 'User',
      email: simFormData.email || 'user@example.com',
      subject: simFormData.subject || 'New Inquiry',
      body: simFormData.body || '',
      timestamp: 'Just now',
      read: false,
      initials: (simFormData.sender || 'U').split(' ').map(n => n[0]).join('').toUpperCase(),
      color: 'bg-emerald-600',
    };

    setEmails(prev => [newEmail, ...prev]);
    setShowSimulateModal(false);
    setSimFormData({ sender: '', email: '', subject: '', body: '' });
    setSelectedId(newId);

    try {
      const analysis = await analyzeSupportEmail(newEmail);
      setEmails(prev => prev.map(item => 
        item.id === newId ? { ...item, analysis } : item
      ));
      setEditedReply(analysis.suggestedReply);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredEmails = useMemo(() => {
    return emails.filter(e => {
      const matchesSearch = e.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          e.subject.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = (categoryFilter === 'All') || (e.analysis?.category === categoryFilter);

      if (!matchesSearch || !matchesCategory) return false;

      switch(activeTab) {
        case 'starred': return e.starred && !e.deleted;
        case 'trash': return e.deleted;
        case 'archive': return e.archived && !e.deleted;
        case 'sent': return e.isSent && !e.deleted;
        default: return !e.deleted && !e.archived && !e.isSent;
      }
    });
  }, [emails, searchQuery, categoryFilter, activeTab]);

  const handleLogin = async (selectedSource: 'gmail' | 'outlook' | 'demo') => {
    if (selectedSource === 'demo') {
      setSource('demo');
      setIsLoggedIn(true);
      return;
    }

    setIsLoggingIn(true);
    try {
      const redirectUri = `${window.location.origin}/api/auth/${selectedSource === 'gmail' ? 'google' : 'outlook'}/callback`;
      const response = await fetch(`/api/auth/${selectedSource === 'gmail' ? 'google' : 'outlook'}/url?redirectUri=${encodeURIComponent(redirectUri)}`);
      const { url } = await response.json();
      
      window.open(url, 'oauth_popup', 'width=600,height=700');
    } catch (error) {
      console.error("OAuth URL fetch failed:", error);
      setIsLoggingIn(false);
    }
  };

  const toggleEmailSelection = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setMultiSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearMultiSelection = () => setMultiSelectedIds(new Set());

  const handleBulkArchive = () => {
    setEmails(prev => prev.map(e => multiSelectedIds.has(e.id) ? { ...e, archived: true } : e));
    clearMultiSelection();
  };

  const handleBulkDelete = () => {
    setEmails(prev => prev.map(e => multiSelectedIds.has(e.id) ? { ...e, deleted: true } : e));
    clearMultiSelection();
  };

  const handleBulkMarkRead = (read: boolean) => {
    setEmails(prev => prev.map(e => multiSelectedIds.has(e.id) ? { ...e, read } : e));
    clearMultiSelection();
  };

  const handleSelectEmail = (id: string) => {
    setSelectedId(id);
    setEmails(prev => prev.map(e => e.id === id ? { ...e, read: true } : e));
    const email = emails.find(e => e.id === id);
    setEditedReply(email?.analysis?.suggestedReply || '');
    setCcRecipient('');
    setBccRecipient('');
    setShowCcBcc(false);
  };

  const toggleStar = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setEmails(prev => prev.map(e => e.id === id ? { ...e, starred: !e.starred } : e));
  };

  const moveToTrash = () => {
    if (!selectedId) return;
    setEmails(prev => prev.map(e => e.id === selectedId ? { ...e, deleted: true } : e));
    setSelectedId(null);
  };

  const archiveEmail = () => {
    if (!selectedId) return;
    setEmails(prev => prev.map(e => e.id === selectedId ? { ...e, archived: true } : e));
    setSelectedId(null);
  };

  const markAsUnread = () => {
    if (!selectedId) return;
    setEmails(prev => prev.map(e => e.id === selectedId ? { ...e, read: false } : e));
    setSelectedId(null);
  };

  const handleForward = () => {
    if (!selectedEmail || !forwardRecipient) return;
    
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);

    setEmails(prev => [
      ...prev,
      {
        id: `fwd-${Date.now()}`,
        sender: 'Me (Forwarded)',
        email: 'support@debales.ai',
        subject: `Fwd: ${selectedEmail.subject}`,
        body: `---------- Forwarded message ---------\nFrom: ${selectedEmail.sender} <${selectedEmail.email}>\nDate: ${selectedEmail.timestamp}\nSubject: ${selectedEmail.subject}\nTo: ${forwardRecipient}\n\n${selectedEmail.body}`,
        timestamp: 'Just now',
        read: true,
        initials: 'Me',
        color: 'bg-indigo-600',
        isSent: true
      }
    ]);

    setShowForwardModal(false);
    setForwardRecipient('');
  };

  const handleAnalyze = async () => {
    if (!selectedEmail) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeSupportEmail(selectedEmail);
      setEmails(prev => prev.map(e => 
        e.id === selectedEmail.id ? { ...e, analysis } : e
      ));
      setEditedReply(analysis.suggestedReply);
    } catch (error) {
      console.error(error);
      alert('Analysis failed. Please check your API key.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSend = () => {
    if (!selectedEmail) return;
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
    
    // Create a new "Sent" email or just mark this one as sent and respond
    setEmails(prev => [
      ...prev.map(e => e.id === selectedEmail.id ? { ...e, read: true, archived: true } : e), // Archive incoming
      {
        id: `sent-${Date.now()}`,
        sender: 'Me (Support Team)',
        email: 'support@debales.ai',
        subject: `Re: ${selectedEmail.subject}`,
        body: (() => {
          let extra = '';
          if (ccRecipient) extra += `Cc: ${ccRecipient}\n`;
          if (bccRecipient) extra += `Bcc: ${bccRecipient}\n`;
          return extra ? `${extra}\n${editedReply}` : editedReply;
        })(),
        timestamp: 'Just now',
        read: true,
        initials: 'Me',
        color: 'bg-indigo-600',
        isSent: true
      }
    ]);
    setSelectedId(null);
    setCcRecipient('');
    setBccRecipient('');
    setShowCcBcc(false);
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} isLoggingIn={isLoggingIn} />;
  }

  return (
    <div className="flex h-screen w-screen bg-[#0d0f12] text-[#f0f2f5] font-sans overflow-hidden">
      {/* Navigation Rail */}
      <nav className="w-16 bg-[#13161b] border-r border-white/5 flex flex-col items-center py-6 gap-6 flex-shrink-0">
        <button 
          onClick={() => setShowDashboard(!showDashboard)}
          className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-all
            ${showDashboard ? 'bg-white text-black' : 'bg-blue-500 text-white shadow-lg shadow-blue-500/20 hover:scale-105'}
          `}
        >
          <Sparkles className="w-6 h-6" />
        </button>
        <NavIcon icon={<Inbox className="w-5 h-5" />} active={activeTab === 'inbox'} onClick={() => setActiveTab('inbox')} />
        <NavIcon icon={<Star className="w-5 h-5" />} active={activeTab === 'starred'} onClick={() => setActiveTab('starred')} />
        <NavIcon icon={<Send className="w-5 h-5" />} active={activeTab === 'sent'} onClick={() => setActiveTab('sent')} />
        <NavIcon icon={<Archive className="w-5 h-5" />} active={activeTab === 'archive'} onClick={() => setActiveTab('archive')} />
        <NavIcon icon={<Trash2 className="w-5 h-5" />} active={activeTab === 'trash'} onClick={() => setActiveTab('trash')} />
        
        <div className="mt-auto pt-6 border-t border-white/5 w-full flex flex-col items-center gap-6">
          <button 
            onClick={handleLogout}
            className="w-10 h-10 rounded-xl bg-[#1a1e25] flex items-center justify-center hover:bg-white/5 transition-all text-[#8b9099] border border-white/5"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-emerald-400 flex items-center justify-center text-[10px] font-bold">
            AS
          </div>
        </div>
      </nav>

      {/* AI Dashboard Overlay */}
      <AnimatePresence>
        {showDashboard && (
          <motion.div 
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="fixed inset-y-0 left-16 right-0 z-40 bg-[#0d0f12]/95 backdrop-blur-xl border-l border-white/5 p-12 transition-all overflow-y-auto custom-scrollbar"
          >
            <div className="max-w-5xl mx-auto">
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/40">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">AI Agency Intelligence</h1>
                    <p className="text-[#8b9099] text-sm">Real-time performance metrics for your support mission.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowDashboard(false)}
                  className="p-3 bg-[#1a1e25] hover:bg-white/5 rounded-2xl border border-white/5 text-[#8b9099] hover:text-white transition-all"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                <DashboardStat label="Processed" value={emails.length.toString()} sub="Last 24 hours" icon={<MessageSquare className="text-blue-400" />} />
                <DashboardStat label="Accuracy" value="98.2%" sub="Intent Detection" icon={<CheckCircle2 className="text-emerald-400" />} />
                <DashboardStat label="Response" value="0.4s" sub="Draft Generation" icon={<Clock className="text-purple-400" />} />
                <DashboardStat label="Escalated" value="2.1%" sub="Needs manual rev" icon={<AlertCircle className="text-amber-400" />} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#13161b] border border-white/5 rounded-[32px] p-8 shadow-2xl">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <Filter className="w-5 h-5 text-blue-400" />
                    Categorization Mix
                  </h3>
                  <div className="space-y-4">
                    <ProgressRow label="Refunds" percent={45} color="bg-red-400" />
                    <ProgressRow label="Order Issues" percent={28} color="bg-orange-400" />
                    <ProgressRow label="General Inquiries" percent={18} color="bg-blue-400" />
                    <ProgressRow label="Billing" percent={9} color="bg-emerald-400" />
                  </div>
                </div>

                <div className="bg-[#13161b] border border-white/5 rounded-[32px] p-8 shadow-2xl">
                  <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-emerald-400" />
                    Sentiment Pulse
                  </h3>
                  <div className="flex items-end justify-between h-40 gap-4">
                    <SentimentBar label="Anger" height="20%" color="bg-red-500/20" border="border-red-500/30" />
                    <SentimentBar label="Neutral" height="65%" color="bg-blue-500/20" border="border-blue-500/30" />
                    <SentimentBar label="Happy" height="85%" color="bg-emerald-500/20" border="border-emerald-500/30" />
                    <SentimentBar label="Urgent" height="40%" color="bg-amber-500/20" border="border-amber-500/30" />
                  </div>
                </div>
              </div>

              <div className="mt-12 p-8 bg-blue-500/10 border border-blue-500/20 rounded-[32px] flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-blue-100 mb-1">AI Optimization Active</h4>
                  <p className="text-sm text-blue-200/60">Learning from your draft edits to improve future responses.</p>
                </div>
                <button className="px-6 py-3 bg-blue-500 text-white font-bold rounded-2xl hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20">
                  Update Training Model
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Secondary Sidebar: Email List */}
      <div className="w-[340px] bg-[#13161b] border-r border-white/5 flex flex-col flex-shrink-0">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold text-[#555c66] uppercase tracking-widest">{source} support</h2>
            <button 
              onClick={() => setShowSimulateModal(true)}
              className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md text-[10px] font-bold hover:bg-emerald-500/20 transition-all"
            >
              <RefreshCw className="w-2.5 h-2.5" />
              Simulate Inbound
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555c66]" />
            <input 
              type="text" 
              placeholder="Search conversations..."
              className="w-full bg-[#1a1e25] border border-white/5 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-blue-500/50 transition-colors"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 mt-4 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
            <FilterButton label="All" active={categoryFilter === 'All'} onClick={() => setCategoryFilter('All')} />
            <FilterButton label="Refund" active={categoryFilter === 'Refund'} onClick={() => setCategoryFilter('Refund')} />
            <FilterButton label="Order Issue" active={categoryFilter === 'Order Issue'} onClick={() => setCategoryFilter('Order Issue')} />
            <FilterButton label="Inquiry" active={categoryFilter === 'Inquiry'} onClick={() => setCategoryFilter('Inquiry')} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <AnimatePresence>
            {multiSelectedIds.size > 0 && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="bg-blue-500/10 border-b border-blue-500/20 px-4 py-2 flex items-center justify-between sticky top-0 z-20 backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <button 
                    onClick={clearMultiSelection}
                    className="p-1 hover:bg-white/10 rounded transition-colors text-blue-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{multiSelectedIds.size} Selected</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleBulkMarkRead(false)} className="p-1.5 hover:bg-white/10 rounded transition-colors text-blue-400" title="Mark as Unread"><Mail className="w-3 h-3" /></button>
                  <button onClick={handleBulkArchive} className="p-1.5 hover:bg-white/10 rounded transition-colors text-blue-400" title="Archive"><Archive className="w-3 h-3" /></button>
                  <button onClick={handleBulkDelete} className="p-1.5 hover:bg-white/10 rounded transition-colors text-blue-400" title="Trash"><Trash2 className="w-3 h-3" /></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {filteredEmails.length === 0 ? (
            <div className="py-12 text-center opacity-20 flex flex-col items-center gap-2">
              <Inbox className="w-8 h-8" />
              <div className="text-xs font-medium">No results found</div>
            </div>
          ) : (
            filteredEmails.map((email) => (
              <EmailListItem 
                key={email.id} 
                email={email} 
                selected={selectedId === email.id} 
                multiSelected={multiSelectedIds.has(email.id)}
                onClick={() => handleSelectEmail(email.id)}
                onToggleStar={(e) => toggleStar(email.id, e)}
                onToggleSelect={(e) => toggleEmailSelection(email.id, e)}
              />
            ))
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0d0f12]">
        <header className="h-16 bg-[#13161b] border-bottom border-white/5 px-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <span className="text-xs font-medium text-blue-400 capitalize">{source} AI Active</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={markAsUnread}
              disabled={!selectedId}
              title="Mark as Unread"
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#8b9099] disabled:opacity-20"
            >
              <Mail className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setShowForwardModal(true)}
              disabled={!selectedId}
              title="Forward"
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#8b9099] disabled:opacity-20"
            >
              <Forward className="w-4 h-4" />
            </button>
            <button 
              onClick={archiveEmail}
              disabled={!selectedId}
              title="Archive"
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#8b9099] disabled:opacity-20"
            >
              <Archive className="w-4 h-4" />
            </button>
            <button 
              onClick={moveToTrash}
              disabled={!selectedId}
              title="Move to Trash"
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#8b9099] disabled:opacity-20"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="h-4 w-[1px] bg-white/5 mx-1" />
            <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-[#8b9099]">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-12 custom-scrollbar flex flex-col items-center">
          <AnimatePresence mode="wait">
            {!selectedEmail ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center opacity-40 max-w-sm"
              >
                <div className="w-16 h-16 bg-[#1a1e25] rounded-2xl flex items-center justify-center mb-6 border border-white/5 shadow-2xl">
                  <Inbox className="w-8 h-8 text-[#555c66]" />
                </div>
                <h3 className="text-lg font-medium mb-2 text-[#f0f2f5]">Select a conversation</h3>
                <p className="text-sm text-[#8b9099] leading-relaxed">Choose an email from the left pane to analyze intent and generate an AI response.</p>
              </motion.div>
            ) : (
              <motion.div
                key={selectedEmail.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-3xl"
              >
                <div className="mb-10">
                  <h1 className="text-3xl font-semibold mb-8 tracking-tight text-white leading-tight">{selectedEmail.subject}</h1>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full ${selectedEmail.color} flex items-center justify-center font-bold text-white shadow-xl text-lg`}>
                      {selectedEmail.initials}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-semibold text-[15px]">{selectedEmail.sender}</span>
                        <span className="text-xs text-[#555c66]">{selectedEmail.timestamp}</span>
                      </div>
                      <div className="text-xs text-[#555c66]">&lt;{selectedEmail.email}&gt;</div>
                    </div>
                  </div>
                </div>

                <div className="prose prose-invert max-w-none text-[#d1d5db] leading-relaxed whitespace-pre-wrap text-[16px] border-l border-white/5 pl-8 ml-6">
                  {selectedEmail.body}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Right Sidebar: AI Inspector */}
      <aside className="w-96 bg-[#13161b] border-l border-white/5 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <h2 className="text-xs font-bold text-[#f0f2f5] uppercase tracking-widest">AI Intelligence</h2>
          </div>
          <button 
            disabled={!selectedId || isAnalyzing}
            onClick={handleAnalyze}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
              ${isAnalyzing ? 'bg-blue-500/20 text-blue-400 animate-pulse cursor-wait' : 
                selectedId ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-lg shadow-blue-500/20' : 
                'bg-[#1a1e25] text-[#555c66] cursor-not-allowed'}
            `}
          >
            {isAnalyzing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
            {selectedEmail?.analysis ? 'Re-analyze' : 'Analyze Now'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {!selectedEmail?.analysis && !isAnalyzing ? (
            <div className="text-center py-12 opacity-40">
              <div className="w-12 h-12 bg-[#1a1e25] rounded-xl flex items-center justify-center mx-auto mb-4 border border-white/5">
                <AlertCircle className="w-6 h-6" />
              </div>
              <p className="text-xs px-8">No analysis performed yet. Click the button above to start.</p>
            </div>
          ) : isAnalyzing ? (
            <div className="space-y-6">
              <LoadingCard label="Categorizing content..." progress={30} />
              <LoadingCard label="Detecting sentiment..." progress={60} />
              <LoadingCard label="Drafting professional response..." progress={90} />
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {/* Summary Card */}
              <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4">
                <h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">Intent Summary</h4>
                <p className="text-sm text-blue-100/80 leading-relaxed font-medium">
                  {selectedEmail.analysis.summary}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3">
                <MetricCell label="Category" value={selectedEmail.analysis.category} icon={<Filter className="w-3 h-3" />} />
                <MetricCell label="Sentiment" value={selectedEmail.analysis.sentiment} icon={<MessageSquare className="w-3 h-3" />} />
                <MetricCell label="Priority" value={selectedEmail.analysis.priority} icon={<AlertCircle className="w-3 h-3" />} color={getPriorityColor(selectedEmail.analysis.priority)} />
                <MetricCell label="Confidence" value={`${selectedEmail.analysis.confidence}%`} icon={<CheckCircle2 className="w-3 h-3" />} />
              </div>

              {/* Draft Section */}
              <div className="pt-6 border-t border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest">AI Draft Response</h4>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setShowCcBcc(!showCcBcc)}
                      className={`text-[10px] px-2 py-0.5 rounded border transition-all flex items-center gap-1.5
                        ${showCcBcc 
                          ? 'text-blue-400 bg-blue-400/10 border-blue-400/20' 
                          : 'text-[#555c66] bg-white/5 border-white/10 hover:text-blue-400 hover:border-blue-400/20'}
                      `}
                    >
                      <Users className="w-3 h-3" />
                      Cc/Bcc
                    </button>
                    <span className="text-[10px] text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded">Personalized</span>
                  </div>
                </div>
                <AnimatePresence>
                  {showCcBcc && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                      animate={{ height: 'auto', opacity: 1, marginBottom: 16 }}
                      exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                      className="space-y-3 overflow-hidden"
                    >
                      <div className="flex items-center gap-3 bg-[#1a1e25] border border-white/5 rounded-xl px-4 py-2 transition-colors focus-within:border-blue-500/50">
                        <span className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest min-w-[24px]">Cc</span>
                        <input 
                          type="text"
                          className="flex-1 bg-transparent border-none text-xs text-[#f0f2f5] focus:outline-none placeholder:text-[#555c66]"
                          placeholder="Add recipients..."
                          value={ccRecipient}
                          onChange={(e) => setCcRecipient(e.target.value)}
                        />
                      </div>
                      <div className="flex items-center gap-3 bg-[#1a1e25] border border-white/5 rounded-xl px-4 py-2 transition-colors focus-within:border-blue-500/50">
                        <span className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest min-w-[24px]">Bcc</span>
                        <input 
                          type="text"
                          className="flex-1 bg-transparent border-none text-xs text-[#f0f2f5] focus:outline-none placeholder:text-[#555c66]"
                          placeholder="Add hidden recipients..."
                          value={bccRecipient}
                          onChange={(e) => setBccRecipient(e.target.value)}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <textarea 
                  className="w-full h-64 bg-[#1a1e25] border border-white/5 rounded-xl p-4 text-xs leading-relaxed text-[#f0f2f5] focus:outline-none focus:border-blue-500/50 resize-none transition-colors"
                  value={editedReply}
                  onChange={(e) => setEditedReply(e.target.value)}
                  placeholder="Draft reply will appear here..."
                />
                <div className="mt-4 flex gap-3">
                  <button 
                    onClick={handleSend}
                    className="flex-1 bg-white text-black font-semibold py-2.5 rounded-xl text-xs hover:bg-white/90 transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.3 h-3.3" />
                    Send Response
                  </button>
                  <button className="w-12 bg-[#1a1e25] border border-white/5 rounded-xl flex items-center justify-center hover:bg-white/5 transition-all">
                    <Trash2 className="w-4 h-4 text-[#555c66]" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </aside>

      {/* Notification Toast */}
      <AnimatePresence>
        {showNotification && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-[#1a1e25] border border-emerald-500/30 text-emerald-100 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 z-50"
          >
            <div className="w-6 h-6 bg-emerald-500/20 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
            <span className="text-sm font-medium">Response sent successfully</span>
            <button onClick={() => setShowNotification(false)}>
              <X className="w-4 h-4 text-[#555c66] hover:text-white" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Forward Modal */}
      <AnimatePresence>
        {showForwardModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowForwardModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-[#13161b] border border-white/5 rounded-3xl shadow-2xl p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Forward className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Forward Email</h2>
                  <p className="text-xs text-[#555c66]">Send this conversation to another recipient.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest">Recipient Address</label>
                  <input 
                    autoFocus
                    required
                    type="email"
                    className="w-full bg-[#1a1e25] border border-white/5 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500/50"
                    placeholder="e.g. manager@agency.com"
                    value={forwardRecipient}
                    onChange={e => setForwardRecipient(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleForward()}
                  />
                </div>
                
                <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                  <div className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest mb-2">Message Preview</div>
                  <div className="text-xs text-[#8b9099] line-clamp-3 italic">
                    Fwd: {selectedEmail?.subject}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setShowForwardModal(false)}
                    className="flex-1 bg-white/5 text-[#8b9099] font-semibold py-3 rounded-2xl text-xs hover:bg-white/10 transition-all font-sans"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleForward}
                    disabled={!forwardRecipient}
                    className="flex-1 bg-blue-500 text-white font-semibold py-3 rounded-2xl text-xs hover:bg-blue-600 shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-sans"
                  >
                    Send Forward
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Simulate Inbound Modal */}
      <AnimatePresence>
        {showSimulateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setShowSimulateModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-[#13161b] border border-white/5 rounded-3xl shadow-2xl p-8 overflow-hidden"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Simulate Inbound Email</h2>
                  <p className="text-xs text-[#555c66]">Paste your real support query to test AI tagging.</p>
                </div>
              </div>

              <form onSubmit={handleSimulateSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest">Sender Name</label>
                    <input 
                      required
                      className="w-full bg-[#1a1e25] border border-white/5 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50"
                      placeholder="e.g. John Doe"
                      value={simFormData.sender}
                      onChange={e => setSimFormData({...simFormData, sender: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest">Sender Email</label>
                    <input 
                      required
                      type="email"
                      className="w-full bg-[#1a1e25] border border-white/5 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50"
                      placeholder="e.g. john@example.com"
                      value={simFormData.email}
                      onChange={e => setSimFormData({...simFormData, email: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest">Subject</label>
                  <input 
                    required
                    className="w-full bg-[#1a1e25] border border-white/5 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50"
                    placeholder="e.g. Broken screen issue"
                    value={simFormData.subject}
                    onChange={e => setSimFormData({...simFormData, subject: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#555c66] uppercase tracking-widest">Email Body</label>
                  <textarea 
                    required
                    rows={4}
                    className="w-full bg-[#1a1e25] border border-white/5 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 resize-none"
                    placeholder="I recently bought a camera and..."
                    value={simFormData.body}
                    onChange={e => setSimFormData({...simFormData, body: e.target.value})}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowSimulateModal(false)}
                    className="flex-1 bg-white/5 text-[#8b9099] font-semibold py-3 rounded-2xl text-xs hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-emerald-500 text-white font-semibold py-3 rounded-2xl text-xs hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all"
                  >
                    Simulate Send
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface LoginPageProps {
  onLogin: (source: 'gmail' | 'outlook' | 'demo') => void;
  isLoggingIn?: boolean;
}

function LoginPage({ onLogin, isLoggingIn }: LoginPageProps) {
  return (
    <div className="h-screen w-screen flex bg-[#0d0f12]">
      {/* Left Pane: Branding/Technical */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-blue-600 to-indigo-900 flex-col p-16 justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full" style={{ backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`, backgroundSize: '40px 40px' }} />
        </div>
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center border border-white/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">DeBales AI</span>
        </div>

        <div className="relative z-10">
          <h1 className="text-7xl font-bold text-white mb-6 leading-[0.9] tracking-tighter">
            Automate your<br />support<br />mission.
          </h1>
          <p className="text-blue-100/60 text-lg max-w-md leading-relaxed">
            High-fidelity AI Agent that categorizes, analyzes sentiment, and drafts perfect responses for your inbox.
          </p>
        </div>

        <div className="relative z-10 flex gap-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex-1">
            <div className="text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-2">Automated Today</div>
            <div className="text-2xl font-bold text-white">4.2k <span className="text-sm text-blue-300">Emails</span></div>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex-1">
            <div className="text-[10px] font-bold text-blue-200 uppercase tracking-widest mb-2">Response Time</div>
            <div className="text-2xl font-bold text-white">0.4 <span className="text-sm text-blue-300">Seconds</span></div>
          </div>
        </div>
      </div>

      {/* Right Pane: Login Options */}
      <div className="w-full lg:w-[500px] bg-[#0d0f12] flex flex-col items-center justify-center p-8 border-l border-white/5">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center lg:text-left">
            <div className="lg:hidden mb-6 flex items-center justify-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">DeBales AI</span>
            </div>
            <h2 className="text-3xl font-semibold text-white mb-2">Welcome to DeBales AI</h2>
            <p className="text-[#8b9099] text-sm">Select your source to start analyzing incoming emails.</p>
          </div>

          <div className="space-y-4">
            <LoginButton 
              label={isLoggingIn ? "Connecting..." : "Sign in with Gmail"}
              icon={<img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />}
              onClick={() => onLogin('gmail')}
              disabled={isLoggingIn}
            />
            <LoginButton 
              label={isLoggingIn ? "Connecting..." : "Sign in with Outlook"}
              icon={<img src="https://www.microsoft.com/favicon.ico" className="w-5 h-5" alt="Microsoft" />}
              onClick={() => onLogin('outlook')}
              disabled={isLoggingIn}
            />
            
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#0d0f12] px-2 text-[#555c66] font-bold">Or</span></div>
            </div>

            <button 
              onClick={() => onLogin('demo')}
              className="w-full py-4 text-sm font-medium text-[#c0c4cc] hover:text-white transition-colors"
            >
              Continue with Demo Dashboard
            </button>
          </div>

          <p className="text-center text-[10px] text-[#555c66] px-8 leading-relaxed">
            By connecting, you authorize DeBales AI to analyze support content and generate draft replies. Your data remains secure and encrypted.
          </p>
        </div>
      </div>
    </div>
  );
}

function LoginButton({ label, icon, onClick, disabled }: { label: string, icon: React.ReactNode, onClick: () => void, disabled?: boolean }) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-4 bg-[#1a1e25] border border-white/5 text-[#f0f2f5] px-6 py-4 rounded-2xl hover:bg-white/[0.05] transition-all group active:scale-[0.98] disabled:opacity-50 disabled:cursor-wait"
    >
      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
        {icon}
      </div>
      <span className="font-semibold text-sm">{label}</span>
    </button>
  );
} 


