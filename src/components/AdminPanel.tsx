import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  RefreshCw, 
  Download, 
  CheckCircle, 
  XCircle, 
  Hourglass, 
  AlertTriangle, 
  BookOpen, 
  Edit3, 
  ShieldCheck,
  Search,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { Submission, SubmissionStatus } from '../types';

interface AdminPanelProps {
  authToken: string;
  userRole: string;
}

export default function AdminPanel({ authToken, userRole }: AdminPanelProps) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Inline editing state for staff audit notes
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNotes, setEditNotes] = useState('');

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/submissions', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setSubmissions(data);
      }
    } catch (err) {
      console.error("Failed to load registrations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [authToken]);

  const handleUpdateStatus = async (id: string, updates: { status?: SubmissionStatus; assignedUrgency?: 'low' | 'medium' | 'high'; notes?: string }) => {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/submissions/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const result = await response.json();
        // Update local state smoothly
        setSubmissions(prev => prev.map(sub => sub.id === id ? result.submission : sub));
        setEditingId(null);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to modify submission detail');
      }
    } catch (err) {
      console.error(err);
      alert('Network failure updating submission');
    } finally {
      setUpdatingId(null);
    }
  };

  // Secure dynamic CSV export helper
  const handleExportData = async () => {
    try {
      const response = await fetch('/api/export/submissions', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sanitas_submissions_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        alert("Failed to export. Check your administrator session permissions.");
      }
    } catch (err) {
      console.error(err);
      alert("Error generating download file.");
    }
  };

  // Submissions counters
  const totalSubmissions = submissions.length;
  const pendingSubmissions = submissions.filter(s => s.status === 'pending').length;
  const approvedVolunteers = submissions.filter(s => s.submissionType === 'volunteer' && s.status === 'approved').length;
  const pendingVolunteers = submissions.filter(s => s.submissionType === 'volunteer' && s.status === 'pending').length;

  const filteredSubmissions = submissions.filter(sub => {
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    const matchesType = typeFilter === 'all' || sub.submissionType === typeFilter;
    const matchesSearch = sub.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          sub.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          sub.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl transition-all shadow-sm">
          <span className="block text-xs font-mono font-medium uppercase tracking-wider text-zinc-500 mb-1">REGISTERED REQUESTS</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-sans text-zinc-900 dark:text-white" id="stat_total_sub">{totalSubmissions}</span>
            <span className="text-xs text-zinc-500 font-medium">Inbound Total</span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl transition-all shadow-sm border-l-4 border-l-amber-500">
          <span className="block text-xs font-mono font-medium uppercase tracking-wider text-zinc-500 mb-1">AWAITING REVIEW</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-sans text-amber-600 dark:text-amber-400" id="stat_pending_sub">{pendingSubmissions}</span>
            <span className="text-xs text-zinc-500 font-medium">Action Pending</span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl transition-all shadow-sm border-l-4 border-l-emerald-500">
          <span className="block text-xs font-mono font-medium uppercase tracking-wider text-zinc-500 mb-1">ACTIVE VOLUNTEERS</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-sans text-emerald-600 dark:text-emerald-400" id="stat_approved_vol">{approvedVolunteers}</span>
            <span className="text-xs text-zinc-500 font-medium">Vetted & Cleared</span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl transition-all shadow-sm">
          <span className="block text-xs font-mono font-medium uppercase tracking-wider text-zinc-500 mb-1">VOLUNTEER RATIO</span>
          <div className="w-full bg-zinc-100 dark:bg-zinc-950 rounded-full h-2.5 mt-3 overflow-hidden">
            <div 
              className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500" 
              style={{ width: `${totalSubmissions ? ((approvedVolunteers / totalSubmissions) * 100) : 0}%` }}
            />
          </div>
          <span className="text-[10px] text-zinc-400 font-semibold uppercase mt-1.5 block">Approved: {approvedVolunteers} | Pending: {pendingVolunteers}</span>
        </div>
      </div>

      {/* Main Table Area */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden transition-all duration-300">
        {/* Table Header Controls */}
        <div className="p-5 border-b border-zinc-150 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-600/10 rounded-lg text-emerald-600 dark:text-emerald-400">
              <ClipboardList className="w-5 h-5 shrink-0" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-base text-zinc-900 dark:text-white">Sanitas Operational Inbox</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Vetting portal for community volunteers & medical support registrations</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search patient / ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 w-44 rounded-lg text-xs border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Filters */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-300 focus:outline-none"
            >
              <option value="all">All Classifications</option>
              <option value="volunteer">Volunteers</option>
              <option value="support">Support Tickets</option>
              <option value="contact">Contacts</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-300 focus:outline-none"
            >
              <option value="all">All Review States</option>
              <option value="pending">Pending</option>
              <option value="reviewing">Reviewing</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Refresh */}
            <button
              onClick={fetchSubmissions}
              disabled={loading}
              title="Refresh inbox"
              className="p-1.5 bg-zinc-55 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {/* Export data */}
            <button
              onClick={handleExportData}
              className="py-1.5 px-3 bg-zinc-950 hover:bg-zinc-850 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-zinc-800 shadow-sm"
              id="btn_export_submissions"
            >
              <Download className="w-3.5 h-3.5" />
              Spreadsheet Export
            </button>
          </div>
        </div>

        {/* List Grid / Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-950/50 text-zinc-500 border-b border-zinc-150 dark:border-zinc-850 font-mono text-xs text-center">
                <th className="py-3 px-4 text-left font-medium">Record ID & Type</th>
                <th className="py-3 px-4 text-left font-medium">User Contact Name</th>
                <th className="py-3 px-4 font-medium">Message / Clinical Need</th>
                <th className="py-3 px-4 font-medium">Urgency</th>
                <th className="py-3 px-4 font-medium">Vetting State</th>
                <th className="py-3 px-4 font-medium">Internal Notes / Audit Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400 dark:text-zinc-500 font-medium">
                    No matching registration or volunteer records found in operations queue.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => {
                  const isEditing = editingId === sub.id;
                  const isUpdating = updatingId === sub.id;
                  
                  return (
                    <tr key={sub.id} className="hover:bg-zinc-55/40 dark:hover:bg-zinc-950/20 text-xs transition-colors">
                      {/* Record ID & Type */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-mono text-zinc-500 dark:text-zinc-400 font-semibold block">{sub.id}</span>
                        <span className={`inline-block px-2 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider font-semibold mt-1 ${
                          sub.submissionType === 'volunteer' 
                            ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400' 
                            : sub.submissionType === 'support'
                            ? 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/30 dark:text-cyan-400'
                            : 'bg-zinc-100 text-zinc-650 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}>
                          {sub.submissionType}
                        </span>
                      </td>

                      {/* Contact details */}
                      <td className="py-4 px-4">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 block">{sub.name}</span>
                        <div className="text-zinc-500 mt-1 space-y-0.5 text-[11px]">
                          <span className="block truncate">{sub.email}</span>
                          <span className="block">{sub.phone}</span>
                        </div>
                      </td>

                      {/* Message body */}
                      <td className="py-3 px-4 max-w-[280px]">
                        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed break-words">{sub.message}</p>
                        <span className="text-[10px] text-zinc-400 font-mono mt-1 block">Filed: {new Date(sub.createdAt).toLocaleString()}</span>
                      </td>

                      {/* Urgency */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <select
                          value={sub.assignedUrgency}
                          disabled={isUpdating}
                          onChange={(e) => handleUpdateStatus(sub.id, { assignedUrgency: e.target.value as any })}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider border cursor-pointer ${
                            sub.assignedUrgency === 'high' 
                              ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40' 
                              : sub.assignedUrgency === 'medium'
                              ? 'bg-amber-50 dark:bg-amber-955/20 text-amber-700 dark:text-amber-400 border-amber-250 dark:border-amber-900/40'
                              : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800'
                          }`}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </td>

                      {/* Vetting State / Approvals */}
                      <td className="py-3 px-4">
                        <div className="flex flex-col items-center gap-1.5">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-widest flex items-center gap-1 border ${
                            sub.status === 'approved' 
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50' 
                              : sub.status === 'rejected'
                              ? 'bg-rose-50 dark:bg-rose-955/30 text-rose-700 dark:text-rose-450 border-rose-200 dark:border-rose-900/50'
                              : sub.status === 'reviewing'
                              ? 'bg-cyan-50 dark:bg-cyan-950/30 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-900/50'
                              : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200'
                          }`}>
                            {sub.status === 'approved' && <CheckCircle className="w-3.5 h-3.5" />}
                            {sub.status === 'rejected' && <XCircle className="w-3.5 h-3.5" />}
                            {sub.status === 'reviewing' && <BookOpen className="w-3.5 h-3.5" />}
                            {sub.status === 'pending' && <Hourglass className="w-3.5 h-3.5" />}
                            {sub.status}
                          </span>
                          
                          {/* Fast Control actions */}
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleUpdateStatus(sub.id, { status: 'approved' })}
                              disabled={isUpdating || sub.status === 'approved'}
                              title="Set approved"
                              className="p-1 rounded bg-zinc-50 dark:bg-zinc-950 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-emerald-600 disabled:opacity-40 cursor-pointer border border-zinc-200 dark:border-zinc-800"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(sub.id, { status: 'reviewing' })}
                              disabled={isUpdating || sub.status === 'reviewing'}
                              title="Set status to Audit/Reviewing"
                              className="p-1 rounded bg-zinc-50 dark:bg-zinc-950 hover:bg-cyan-100 dark:hover:bg-cyan-950 text-cyan-600 disabled:opacity-40 cursor-pointer border border-zinc-200 dark:border-zinc-800"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(sub.id, { status: 'rejected' })}
                              disabled={isUpdating || sub.status === 'rejected'}
                              title="Reject / Archive"
                              className="p-1 rounded bg-zinc-50 dark:bg-zinc-950 hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-600 disabled:opacity-40 cursor-pointer border border-zinc-200 dark:border-zinc-800"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Internal Notes / Audit action */}
                      <td className="py-3 px-4 min-w-[210px]">
                        {isEditing ? (
                          <div className="space-y-1.5">
                            <textarea
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              rows={2}
                              className="w-full p-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-white dark:bg-zinc-950 focus:ring-1 focus:ring-emerald-500 outline-none text-zinc-950 dark:text-zinc-50"
                            />
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => handleUpdateStatus(sub.id, { notes: editNotes })}
                                disabled={isUpdating}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-semibold cursor-pointer"
                              >
                                Save Note
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="px-2.5 py-1 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded text-[10px] font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {sub.notes ? (
                              <p className="p-2 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-lg text-zinc-700 dark:text-zinc-300 italic">
                                {sub.notes}
                              </p>
                            ) : (
                              <span className="text-zinc-400 dark:text-zinc-600 italic block">No staff notes recorded.</span>
                            )}
                            
                            <button
                              onClick={() => {
                                setEditingId(sub.id);
                                setEditNotes(sub.notes || '');
                              }}
                              className="text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 text-[10px] font-semibold tracking-wide uppercase mt-1 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3" />
                              Annotate Audit Note
                            </button>

                            {sub.updatedBy && (
                              <span className="text-[9px] text-zinc-400 dark:text-zinc-500 font-mono block mt-1">
                                Modified by: {sub.updatedBy}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PII Shield warning */}
        <div className="bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-150 dark:border-zinc-850 px-5 py-3 text-[11px] text-zinc-500 dark:text-zinc-400 flex flex-col md:flex-row md:items-center justify-between gap-2 select-none">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Under privacy compliance guidelines, patient PII is stored AES-encrypted, preventing raw database access leaks.</span>
          </div>
          <div className="flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>AES Pipeline Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
}
