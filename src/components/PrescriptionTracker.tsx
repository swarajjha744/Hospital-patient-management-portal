import React, { useState, useEffect } from 'react';
import { 
  FileCheck2, 
  Search, 
  Download, 
  FolderLock, 
  RefreshCw, 
  AlertTriangle, 
  ToggleLeft,
  XOctagon,
  CheckCircle2,
  Lock,
  Sparkles,
  ClipboardList
} from 'lucide-react';
import { Prescription } from '../types';

interface PrescriptionTrackerProps {
  authToken: string;
  userRole: string;
}

export default function PrescriptionTracker({ authToken, userRole }: PrescriptionTrackerProps) {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // New Rx form states
  const [newRx, setNewRx] = useState({
    patientName: '',
    patientDob: '',
    medication: '',
    dosage: '',
    frequency: '',
    startDate: '',
    endDate: '',
    notes: ''
  });

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/prescriptions', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPrescriptions(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, [authToken]);

  const handleCreatePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(newRx)
      });

      if (response.ok) {
        const result = await response.json();
        setPrescriptions(prev => [result.prescription, ...prev]);
        setShowAddForm(false);
        setNewRx({
          patientName: '',
          patientDob: '',
          medication: '',
          dosage: '',
          frequency: '',
          startDate: '',
          endDate: '',
          notes: ''
        });
      } else {
        const err = await response.json();
        alert(err.error || 'Failed to issue prescription card');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (id: string, status: Prescription['status']) => {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/prescriptions/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        const result = await response.json();
        setPrescriptions(prev => prev.map(item => item.id === id ? result.prescription : item));
      } else {
        const err = await response.json();
        alert(err.error || 'Failed to alter prescription status');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = prescriptions.filter(item => {
    return item.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
           item.medication.toLowerCase().includes(searchQuery.toLowerCase()) ||
           item.id.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-emerald-600/10 rounded-xl text-emerald-600 dark:text-emerald-400">
            <FileCheck2 className="w-5.5 h-5.5 shrink-0" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-base text-zinc-900 dark:text-white">Pharmaceutical Prescription Trackers</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Approved medication molecules ledger and dosage adherence audits</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Query molecule, patient name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg text-xs border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none w-44 md:w-56"
            />
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="py-1.5 px-3.1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer border border-emerald-500"
            id="btn_rx_trigger_form"
          >
            <Sparkles className="w-4 h-4" />
            Prescribe Medication
          </button>

          <button
            onClick={fetchPrescriptions}
            disabled={loading}
            className="p-1.5 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-955 text-zinc-650 dark:text-zinc-400 rounded-lg cursor-pointer"
            title="Refresh logs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Expandable Add Script form */}
      {showAddForm && (
        <form onSubmit={handleCreatePrescription} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-inner grid grid-cols-1 md:grid-cols-4 gap-4 animate-slide-down">
          <div className="md:col-span-4 pb-2 border-b border-zinc-100 dark:border-zinc-850">
            <span className="font-bold font-sans text-sm text-zinc-900 dark:text-white block">Compile Authorized Prescription Card</span>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-450 mb-1" htmlFor="rx_p_name">
              Patient Full Name *
            </label>
            <input
              type="text"
              id="rx_p_name"
              required
              placeholder="e.g., John Marcus"
              value={newRx.patientName}
              onChange={(e) => setNewRx({ ...newRx, patientName: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-450 mb-1" htmlFor="rx_dob">
              Patient Date of Birth
            </label>
            <input
              type="date"
              id="rx_dob"
              value={newRx.patientDob}
              onChange={(e) => setNewRx({ ...newRx, patientDob: e.target.value })}
              className="w-full px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-655 dark:text-zinc-450 mb-1" htmlFor="rx_molecule">
              Approved Molecule / Drug *
            </label>
            <input
              type="text"
              id="rx_molecule"
              required
              placeholder="e.g., Metformin Hydrochloride"
              value={newRx.medication}
              onChange={(e) => setNewRx({ ...newRx, medication: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-445 mb-1" htmlFor="rx_dosage_input">
              Biochemical Dosage *
            </label>
            <input
              type="text"
              id="rx_dosage_input"
              required
              placeholder="e.g., 500mg table, 2 puffs inhaler"
              value={newRx.dosage}
              onChange={(e) => setNewRx({ ...newRx, dosage: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-445 mb-1" htmlFor="rx_frequency_input">
              Regimen Frequency *
            </label>
            <input
              type="text"
              id="rx_frequency_input"
              required
              placeholder="e.g., Once daily with dinner, Every 4h"
              value={newRx.frequency}
              onChange={(e) => setNewRx({ ...newRx, frequency: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-445 mb-1" htmlFor="rx_start">
              Therapy Start Date *
            </label>
            <input
              type="date"
              id="rx_start"
              required
              value={newRx.startDate}
              onChange={(e) => setNewRx({ ...newRx, startDate: e.target.value })}
              className="w-full px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-445 mb-1" htmlFor="rx_end">
              End Date / refill Cycle
            </label>
            <input
              type="date"
              id="rx_end"
              value={newRx.endDate}
              onChange={(e) => setNewRx({ ...newRx, endDate: e.target.value })}
              className="w-full px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-445 mb-1" htmlFor="rx_notes">
              authorized clinical Notes
            </label>
            <input
              type="text"
              id="rx_notes"
              placeholder="e.g., monitor kidney functions"
              value={newRx.notes}
              onChange={(e) => setNewRx({ ...newRx, notes: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 outline-none"
            />
          </div>

          <div className="md:col-span-4 pt-2 border-t border-zinc-150 dark:border-zinc-850 flex justify-end gap-2 text-xs font-sans">
            <button
              type="submit"
              id="btn_submit_rx_confirm"
              className="py-2 px-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold cursor-pointer"
            >
              Issue script card
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="py-2 px-4 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-lg font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Script cards database */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {filtered.length === 0 ? (
          <div className="col-span-3 text-center py-12 bg-white dark:bg-zinc-900 rounded-xl text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800">
            No pharmaceutical cards issued in this range query.
          </div>
        ) : (
          filtered.map((item) => {
            const isUpdating = updatingId === item.id;
            return (
              <div 
                key={item.id} 
                className={`bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 hover:scale-[1.01] active:scale-[0.99] hover:shadow-md transition-all flex flex-col justify-between gap-5 relative overflow-hidden ${
                  item.status === 'active' 
                    ? 'border-l-4 border-l-emerald-500' 
                    : item.status === 'completed'
                    ? 'border-l-4 border-l-zinc-350 dark:border-l-zinc-700 opacity-75'
                    : 'border-l-4 border-l-rose-500 bg-rose-50/5 dark:bg-rose-950/5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-850 pb-2.5">
                    <span className="font-mono text-[9px] text-zinc-400 font-bold uppercase">{item.id}</span>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full font-mono text-[9px] uppercase tracking-wider font-extrabold ${
                      item.status === 'active'
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30'
                        : item.status === 'completed'
                        ? 'bg-zinc-100 text-zinc-500 dark:bg-zinc-850'
                        : 'bg-rose-50 text-rose-600 dark:bg-rose-955/35'
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    <div>
                      <span className="text-[10px] text-zinc-400 uppercase font-mono block">Patient File</span>
                      <span className="font-sans font-extrabold text-sm text-zinc-950 dark:text-zinc-50 block">{item.patientName}</span>
                    </div>

                    <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-150 dark:border-zinc-850">
                      <span className="text-[10px] text-zinc-400 uppercase font-mono block">Molecule Formula</span>
                      <span className="font-bold text-xs text-zinc-900 dark:text-white mt-0.5 block">{item.medication}</span>
                      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-1">{item.dosage} — {item.frequency}</span>
                    </div>

                    <div className="text-[11px] text-zinc-500 mt-1.5 space-y-0.5 font-medium leading-relaxed">
                      <div>Cycle: <span className="font-mono font-bold text-zinc-800 dark:text-zinc-300">{item.startDate}</span> to <span className="font-mono font-bold text-zinc-800 dark:text-zinc-300">{item.endDate}</span></div>
                      {item.notes && <div className="italic text-zinc-650 dark:text-zinc-400 mt-2 p-1.5 bg-zinc-50 dark:bg-zinc-950/30 border border-zinc-100 dark:border-zinc-850 rounded">Note: "{item.notes}"</div>}
                    </div>
                  </div>
                </div>

                {/* Script action handlers (Doctors only) */}
                {(userRole === 'doctor' || userRole === 'admin') && (
                  <div className="pt-3 border-t border-dashed border-zinc-100 dark:border-zinc-850 flex justify-between items-center text-[11px]">
                    <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold">MD Clinical authorization</span>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'completed')}
                        disabled={isUpdating || item.status === 'completed'}
                        id={`btn_complete_rx_${item.id}`}
                        className="py-1 px-2 text-[10px] font-bold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-950 dark:hover:bg-zinc-850 text-zinc-600 rounded transition text-center cursor-pointer border border-zinc-200 dark:border-zinc-800"
                        title="Mark as completed script cycle"
                      >
                        Complete
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(item.id, 'cancelled')}
                        disabled={isUpdating || item.status === 'cancelled'}
                        id={`btn_cancel_rx_${item.id}`}
                        className="py-1 px-2 text-[10px] font-bold bg-zinc-100 hover:bg-rose-950/40 text-rose-600 rounded transition text-center cursor-pointer border border-zinc-205 dark:border-zinc-800"
                        title="De-authorize prescription card"
                      >
                        Deactivate
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Safety Compliance warning block */}
      <div className="p-4 bg-zinc-50 dark:bg-zinc-950/40 border border-zinc-150 dark:border-zinc-850 rounded-xl text-zinc-500 flex gap-3 text-xs leading-normal select-none">
        <Lock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <p>Pharmacological Ledger Security Active: Refill logs and script de-authorizations generate deep audit signatures in the core system activity log under security rules codes 401A and HIPAA-VI guidelines.</p>
      </div>

    </div>
  );
}
