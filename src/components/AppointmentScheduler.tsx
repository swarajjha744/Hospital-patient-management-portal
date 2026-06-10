import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  UserPlus, 
  Download, 
  CheckCircle, 
  XCircle, 
  Activity, 
  Search, 
  RefreshCw,
  PlusSquare,
  ClipboardList
} from 'lucide-react';
import { Appointment } from '../types';
import { DOCTORS } from '../data/doctors';

interface AppointmentSchedulerProps {
  authToken: string;
  userRole: string;
}

export default function AppointmentScheduler({ authToken, userRole }: AppointmentSchedulerProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Form states
  const [newApt, setNewApt] = useState({
    patientName: '',
    patientDob: '',
    doctorName: 'Dr. Evelyn Stone',
    dateTime: '',
    department: 'Outpatient Care',
    reason: '',
    notes: ''
  });

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const headers: HeadersInit = authToken 
        ? { 'Authorization': `Bearer ${authToken}` }
        : {};
        
      const response = await fetch('/api/appointments', { headers });
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [authToken]);

  const handleCreateApt = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers,
        body: JSON.stringify(newApt)
      });

      if (response.ok) {
        const result = await response.json();
        setAppointments(prev => [result.appointment, ...prev]);
        setShowAddForm(false);
        setNewApt({
          patientName: '',
          patientDob: '',
          doctorName: 'Dr. Evelyn Stone',
          dateTime: '',
          department: 'Outpatient Care',
          reason: '',
          notes: ''
        });
      } else {
        const err = await response.json();
        alert(err.error || 'Failed to file appointment slot');
      }
    } catch (err) {
      console.error(err);
      alert('Error booking appointment slots');
    }
  };

  const handleUpdateStatus = async (id: string, status: Appointment['status']) => {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        const result = await response.json();
        setAppointments(prev => prev.map(item => item.id === id ? result.appointment : item));
      } else {
        const err = await response.json();
        alert(err.error || 'Failed to update calendar status state');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportApts = async () => {
    try {
      const response = await fetch('/api/export/appointments', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sanitas_appointments_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        alert('Failed to export calendars. Ensure you have administrator access keys.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = appointments.filter(a => {
    return a.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
           a.reason.toLowerCase().includes(searchQuery.toLowerCase()) || 
           a.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
           a.doctorName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Search and control bar */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-600/10 rounded-xl text-emerald-600 dark:text-emerald-400">
            <Calendar className="w-5.5 h-5.5 shrink-0" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-base text-zinc-900 dark:text-white">Sanitas Clinical Calendars</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Real-time patient check-in gates and outpatient appointments tracking</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Query slots, MDs, reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg text-xs border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none w-44 md:w-56"
            />
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer border border-emerald-500"
            id="btn_appt_trigger_form"
          >
            <PlusSquare className="w-4 h-4" />
            Schedule timeslot
          </button>

          <button
            onClick={fetchAppointments}
            disabled={loading}
            className="p-1.5 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-955 text-zinc-600 dark:text-zinc-400 rounded-lg cursor-pointer"
            title="Refresh calendars"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleExportApts}
            className="p-1.5 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-955 text-zinc-600 dark:text-zinc-400 rounded-lg cursor-pointer"
            title="Export calendar records as excel CSV"
            id="btn_export_appointments"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expandable Schedule Form */}
      {showAddForm && (
        <form onSubmit={handleCreateApt} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-inner grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-down">
          <div className="md:col-span-3 pb-2 border-b border-zinc-100 dark:border-zinc-850">
            <span className="font-bold text-sm text-zinc-900 dark:text-white block">Schedule New Consultation slot</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="apt_p_name">
              Patient Full Name *
            </label>
            <input
              type="text"
              id="apt_p_name"
              required
              placeholder="e.g., Eleanor Vance"
              value={newApt.patientName}
              onChange={(e) => setNewApt({ ...newApt, patientName: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="apt_dob">
              Patient Date of Birth
            </label>
            <input
              type="date"
              id="apt_dob"
              value={newApt.patientDob}
              onChange={(e) => setNewApt({ ...newApt, patientDob: e.target.value })}
              className="w-full px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="apt_doctor">
              attending Clinician / MD *
            </label>
            <select
              id="apt_doctor"
              value={newApt.doctorName}
              onChange={(e) => {
                const docName = e.target.value;
                const match = DOCTORS.find(d => d.name === docName);
                setNewApt({ 
                  ...newApt, 
                  doctorName: docName,
                  department: match ? match.department : newApt.department
                });
              }}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            >
              {DOCTORS.map(doc => (
                <option key={doc.id} value={doc.name}>
                  {doc.name} ({doc.specialty})
                </option>
              ))}
            </select>
            {(() => {
              const currentDoc = DOCTORS.find(d => d.name === newApt.doctorName);
              if (!currentDoc) return null;
              return (
                <div className="mt-1.5 text-[10px] text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-955 p-1.5 rounded border border-zinc-150 dark:border-zinc-850">
                  🗓️ Attends: <span className="font-bold text-emerald-600 dark:text-emerald-400">{currentDoc.workDays.join(', ')}</span> | <span className="font-semibold text-zinc-700 dark:text-zinc-300">{currentDoc.workHours}</span>
                </div>
              );
            })()}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="apt_datetime_input">
              Preferred Date & Time *
            </label>
            <input
              type="datetime-local"
              id="apt_datetime_input"
              required
              value={newApt.dateTime}
              onChange={(e) => setNewApt({ ...newApt, dateTime: e.target.value })}
              className="w-full px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="apt_dept_input">
              Medical Department *
            </label>
            <select
              id="apt_dept_input"
              value={newApt.department}
              onChange={(e) => setNewApt({ ...newApt, department: e.target.value })}
              className="w-full px-2.5 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="Outpatient Care">Outpatient Emergency Practice</option>
              <option value="Pulmonology">Pulmonology Specialist</option>
              <option value="Endocrinology">Endocrinology Specialist</option>
              <option value="Orthopedics & PT">Orthopedics & Physical Therapy</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="apt_reason_input">
              Consultation Reason description *
            </label>
            <input
              type="text"
              id="apt_reason_input"
              required
              placeholder="e.g., check spirometry, severe back cartilage logs review"
              value={newApt.reason}
              onChange={(e) => setNewApt({ ...newApt, reason: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div className="md:col-span-3 pt-2 flex justify-end gap-2 border-t border-zinc-100 dark:border-zinc-850">
            <button
              type="submit"
              id="btn_submit_apt_slot"
              className="py-2 px-5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg cursor-pointer"
            >
              Confirm Timeslot
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="py-2 px-4 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-semibold rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Calendar Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-2 text-center p-12 bg-white dark:bg-zinc-900 rounded-xl text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800">
            No clinical appointments recorded in query range.
          </div>
        ) : (
          filtered.map((item) => {
            const isUpdating = updatingId === item.id;
            const dateStr = new Date(item.dateTime).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
            const timeStr = new Date(item.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div 
                key={item.id} 
                className={`bg-white dark:bg-zinc-900 border text-xs p-5 rounded-2xl flex flex-col justify-between gap-4 shadow-sm hover:scale-[1.01] active:scale-[0.99] hover:shadow-md transition-all border-l-4 ${
                  item.status === 'completed' 
                    ? 'border-emerald-600/60 border-l-emerald-500' 
                    : item.status === 'cancelled'
                    ? 'border-zinc-200 dark:border-zinc-800 border-l-zinc-350 dark:border-l-zinc-700'
                    : item.status === 'checked-in'
                    ? 'border-teal-500 border-l-teal-500 animate-pulse'
                    : 'border-zinc-200 dark:border-zinc-800 border-l-amber-500'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-2.5">
                    <span className="font-mono text-[10px] text-zinc-400 font-bold uppercase">{item.id}</span>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider font-extrabold ${
                      item.status === 'completed'
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                        : item.status === 'cancelled'
                        ? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                        : item.status === 'checked-in'
                        ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/30 dark:text-teal-400'
                        : 'bg-amber-55/15 text-amber-650'
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="flex gap-4.5 mt-3.5 items-start">
                    <div className="bg-zinc-100 dark:bg-zinc-950 px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800/80 text-center shrink-0 w-16">
                      <Clock className="w-4 h-4 mx-auto text-emerald-600" />
                      <span className="font-bold block text-zinc-900 dark:text-white mt-1 leading-none">{timeStr}</span>
                      <span className="text-[9px] text-zinc-400 font-semibold block mt-1 tracking-tight truncate">{dateStr}</span>
                    </div>

                    <div className="overflow-hidden">
                      <span className="font-extrabold block text-sm text-zinc-950 dark:text-white truncate">{item.patientName}</span>
                      <span className="text-[10px] text-zinc-550 dark:text-zinc-400 block mt-0.5 font-medium">attending: {item.doctorName} • {item.department}</span>
                      <p className="mt-2 text-zinc-750 dark:text-zinc-300 leading-normal font-sans text-xs">{item.reason}</p>
                    </div>
                  </div>
                </div>

                {/* State action gates (Only accessible with auth) */}
                {authToken && (
                  <div className="flex items-center justify-between border-t border-dashed border-zinc-150 dark:border-zinc-850 pt-3 mt-1 text-[11px] text-zinc-500">
                    <span className="font-semibold block truncate max-w-[130px]">Attending clinicians only</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'checked-in')}
                        disabled={isUpdating || item.status === 'checked-in' || item.status === 'completed'}
                        id={`btn_check_in_${item.id}`}
                        className="px-2 py-1 bg-zinc-100 hover:bg-teal-600 hover:text-white dark:bg-zinc-950 text-teal-600 hover:border-teal-600 dark:hover:text-white rounded-lg transition-colors border border-zinc-200 dark:border-zinc-850 font-bold cursor-pointer"
                      >
                        Check-In
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'completed')}
                        disabled={isUpdating || item.status === 'completed'}
                        id={`btn_complete_apt_${item.id}`}
                        className="px-2 py-1 bg-zinc-100 hover:bg-emerald-600 hover:text-white dark:bg-zinc-950 text-emerald-600 hover:border-emerald-600 dark:hover:text-white rounded-lg transition-colors border border-zinc-200 dark:border-zinc-850 font-bold cursor-pointer"
                      >
                        Complete
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'cancelled')}
                        disabled={isUpdating || item.status === 'cancelled' || item.status === 'completed'}
                        id={`btn_cancel_apt_${item.id}`}
                        className="px-2 py-1 bg-zinc-100 hover:bg-rose-950/40 hover:text-rose-455 hover:border-rose-900/50 dark:bg-zinc-950 text-rose-600 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-850 font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
