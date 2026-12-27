import { useEffect, useState } from 'react';
import {
  Loader2, Mail, Phone, CheckCircle2, Clock, Trash2, Send, X,
  MessageSquare, Search, ArrowLeft, Inbox, User as UserIcon,
  AlertCircle, Calendar, Reply
} from 'lucide-react';
import api from '../../api/axios.js';

const STATUS_CONFIG = {
  'new': {
    label: 'New',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
    icon: Mail,
  },
  'in-progress': {
    label: 'In Progress',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    icon: Clock,
  },
  'resolved': {
    label: 'Resolved',
    color: 'bg-green-100 text-green-700 border-green-200',
    dot: 'bg-green-500',
    icon: CheckCircle2,
  },
};

const AdminMessages = () => {
  const [contacts, setContacts] = useState([]);
  const [statusCounts, setStatusCounts] = useState({ new: 0, 'in-progress': 0, resolved: 0 });
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showMobileDetail, setShowMobileDetail] = useState(false);

  // Reply form
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState('in-progress');
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter) params.status = filter;
      const { data } = await api.get('/contact/admin/all', { params });
      setContacts(data.data.contacts);
      setStatusCounts(data.data.statusCounts);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchContacts(); }, [filter]);

  const openMessage = (contact) => {
    setSelected(contact);
    setReplyText(contact.adminReply || '');
    setReplyStatus(contact.status === 'new' ? 'in-progress' : contact.status);
    setShowMobileDetail(true);
  };

  const closeMessage = () => {
    setSelected(null);
    setShowMobileDetail(false);
  };

  const handleReply = async () => {
    if (replyText.trim().length < 3) return alert('Please write a reply');
    setSubmitting(true);
    try {
      const { data } = await api.put(`/contact/${selected._id}/reply`, {
        adminReply: replyText,
        status: replyStatus,
      });
      setSelected(data.data.contact);
      await fetchContacts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send reply');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (status) => {
    try {
      await api.put(`/contact/${selected._id}/status`, { status });
      setSelected({ ...selected, status });
      await fetchContacts();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this message permanently? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/contact/${selected._id}`);
      closeMessage();
      await fetchContacts();
    } catch (err) {
      alert('Failed to delete message');
    } finally {
      setDeleting(false);
    }
  };

  // Filter + search
  const filtered = contacts.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.subject?.toLowerCase().includes(q)
    );
  });

  const filters = [
    { key: '', label: 'All', count: statusCounts.new + statusCounts['in-progress'] + statusCounts.resolved },
    { key: 'new', label: 'New', count: statusCounts.new },
    { key: 'in-progress', label: 'In Progress', count: statusCounts['in-progress'] },
    { key: 'resolved', label: 'Resolved', count: statusCounts.resolved },
  ];

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 lg:h-[calc(100vh-8rem)]">

      {/* ============ INBOX LIST ============ */}
      <div className={`lg:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden ${
        showMobileDetail ? 'hidden lg:flex' : 'flex'
      }`}>

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Inbox className="h-5 w-5 text-brand-600" />
              Inbox
            </h2>
            <span className="text-xs font-bold bg-brand-100 text-brand-700 px-2 py-1 rounded-full">
              {contacts.length}
            </span>
          </div>

          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-9 py-2 text-sm"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1">
            {filters.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-lg transition-all ${
                  filter === f.key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  filter === f.key ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                }`}>
                  {f.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-slate-400">
              <MessageSquare className="h-12 w-12 mb-3 opacity-30" />
              <p className="text-sm font-semibold text-slate-600">No messages</p>
              <p className="text-xs mt-1 text-center">
                {filter ? 'No messages in this filter' : 'You have no messages yet'}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filtered.map(c => {
                const config = STATUS_CONFIG[c.status] || STATUS_CONFIG.new;
                const Icon = config.icon;
                const isUnread = c.status === 'new';
                const isSelected = selected?._id === c._id;

                return (
                  <li
                    key={c._id}
                    onClick={() => openMessage(c)}
                    className={`relative p-4 cursor-pointer hover:bg-slate-50 transition-all border-l-4 ${
                      isSelected
                        ? 'bg-brand-50/70 border-brand-600'
                        : isUnread
                        ? 'border-blue-400'
                        : 'border-transparent'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                        isUnread
                          ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {c.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className={`text-sm truncate ${
                            isUnread ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'
                          }`}>
                            {c.name}
                          </p>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap flex-shrink-0">
                            {formatTime(c.createdAt)}
                          </span>
                        </div>

                        <p className={`text-xs truncate mb-1 ${
                          isUnread ? 'font-semibold text-slate-800' : 'text-slate-600'
                        }`}>
                          {c.subject}
                        </p>

                        <div className="flex items-center justify-between gap-2">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${config.color}`}>
                            <Icon className="h-2.5 w-2.5" />
                            {config.label}
                          </span>
                          {isUnread && (
                            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse flex-shrink-0"></span>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* ============ MESSAGE DETAIL ============ */}
      <div className={`lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden ${
        showMobileDetail ? 'flex' : 'hidden lg:flex'
      }`}>

        {!selected ? (
          // Empty state
          <div className="flex-1 flex items-center justify-center p-8 text-slate-400">
            <div className="text-center max-w-sm">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-50 mb-4">
                <Mail className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="font-bold text-slate-700 text-lg mb-1">Select a message</h3>
              <p className="text-sm text-slate-500">
                Choose a conversation from the inbox to view and reply
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
              {/* Mobile back button */}
              <button
                onClick={closeMessage}
                className="lg:hidden inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-brand-600 mb-3 -ml-1"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Inbox
              </button>

              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 text-lg leading-tight mb-2">
                    {selected.subject}
                  </h3>

                  {/* Customer card */}
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                      {selected.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {selected.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 mt-0.5">
                        <a
                          href={`mailto:${selected.email}`}
                          className="flex items-center gap-1 hover:text-brand-600 transition"
                        >
                          <Mail className="h-3 w-3" />
                          <span className="truncate max-w-[180px]">{selected.email}</span>
                        </a>
                        {selected.phone && (
                          <a
                            href={`tel:${selected.phone}`}
                            className="flex items-center gap-1 hover:text-brand-600 transition"
                          >
                            <Phone className="h-3 w-3" />
                            {selected.phone}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <select
                    value={selected.status}
                    onChange={e => handleStatusChange(e.target.value)}
                    className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border-2 outline-none cursor-pointer transition ${
                      STATUS_CONFIG[selected.status]?.color || 'bg-slate-100'
                    }`}
                  >
                    <option value="new">New</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                    title="Delete message"
                  >
                    {deleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Message Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/50">

              {/* Customer message */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-slate-500 to-slate-700 text-white flex items-center justify-center text-xs font-bold">
                      {selected.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Original Message
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Calendar className="h-2.5 w-2.5" />
                    {new Date(selected.createdAt).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {selected.message}
                </p>
              </div>

              {/* Admin reply (if exists) */}
              {selected.adminReply && (
                <div className="bg-brand-50 rounded-2xl p-4 border border-brand-200 shadow-sm">
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-brand-200">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-xs font-bold">
                        A
                      </div>
                      <p className="text-xs font-bold text-brand-700 uppercase tracking-wide">
                        Your Reply
                      </p>
                    </div>
                    <span className="text-[10px] text-brand-600 flex items-center gap-1">
                      <CheckCircle2 className="h-2.5 w-2.5" />
                      {new Date(selected.repliedAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {selected.adminReply}
                  </p>
                </div>
              )}

              {/* Info note */}
              <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>
                  💡 In production, this reply is sent to the customer's email. Configure email service in Settings for auto-send.
                </span>
              </div>
            </div>

            {/* Reply Section */}
            <div className="p-4 sm:p-5 border-t border-slate-200 bg-white">
              <div className="flex items-center gap-2 mb-2">
                <Reply className="h-4 w-4 text-brand-600" />
                <label className="text-sm font-bold text-slate-800">
                  {selected.adminReply ? 'Update Reply' : 'Reply to Customer'}
                </label>
              </div>
              <textarea
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                rows={3}
                placeholder="Type your reply here..."
                className="input mb-3 resize-none"
              />
              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-2">
                <select
                  value={replyStatus}
                  onChange={e => setReplyStatus(e.target.value)}
                  className="input py-2 text-sm max-w-full sm:max-w-[200px]"
                >
                  <option value="in-progress">Mark as In Progress</option>
                  <option value="resolved">Mark as Resolved</option>
                </select>
                <button
                  onClick={handleReply}
                  disabled={submitting || !replyText.trim()}
                  className="btn-primary flex items-center justify-center gap-2 py-2.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" /> {selected.adminReply ? 'Update Reply' : 'Send Reply'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminMessages;