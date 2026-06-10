import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  Search, 
  UserPlus, 
  Download, 
  Edit3, 
  FileCheck, 
  AlertCircle, 
  Plus, 
  FolderHeart,
  Calendar,
  Lock,
  ArrowRight
} from 'lucide-react';
import { ElectronicHealthRecord } from '../types';

interface EHRManagerProps {
  authToken: string;
  userRole: string;
}

export default function EHRManager({ authToken, userRole }: EHRManagerProps) {
  const [records, setRecords] = useState<ElectronicHealthRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ElectronicHealthRecord | null>(null);

  // Form states
  const [newPatient, setNewPatient] = useState({
    patientName: '',
    patientDob: '',
    gender: 'Female',
    phone: '',
    email: '',
    bloodType: 'O+',
    allergies: '',
    diagnoses: '',
    treatmentPlan: '',
    notes: ''
  });

  // Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [editFields, setEditFields] = useState({
    diagnoses: '',
    treatmentPlan: '',
    allergies: '',
    notes: ''
  });

  const fetchEHR = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/ehr', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setRecords(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEHR();
  }, [authToken]);

  const handleCreateEHR = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/ehr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(newPatient)
      });

      if (response.ok) {
        const result = await response.json();
        setRecords(prev => [result.record, ...prev]);
        setShowAddForm(false);
        setNewPatient({
          patientName: '',
          patientDob: '',
          gender: 'Female',
          phone: '',
          email: '',
          bloodType: 'O+',
          allergies: '',
          diagnoses: '',
          treatmentPlan: '',
          notes: ''
        });
      } else {
        const err = await response.json();
        alert(err.error || "Failed to create patient electronic record");
      }
    } catch (err) {
      console.error(err);
      alert("Network failure filing electronic record");
    }
  };

  const handleUpdateClinical = async (id: string) => {
    try {
      const response = await fetch(`/api/ehr/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(editFields)
      });

      if (response.ok) {
        const result = await response.json();
        setRecords(prev => prev.map(rec => rec.id === id ? result.record : rec));
        setSelectedRecord(result.record); // Sync detail view
        setIsEditing(false);
      } else {
        const err = await response.json();
        alert(err.error || "Failed to alter record details");
      }
    } catch (err) {
      console.error(err);
      alert("Network err updating records");
    }
  };

  const handleExportEHR = async () => {
    try {
      const response = await fetch('/api/export/ehr', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sanitas_ehr_records_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        alert("clinical export failure. Clinician authentication required.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredRecords = records.filter(row => {
    return row.patientName.toLowerCase().includes(searchQuery.toLowerCase()) || 
           row.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
           row.diagnoses.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* EHR Records Directory */}
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden transition-all duration-300">
          {/* Controls Bar */}
          <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-150 dark:border-zinc-850 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <FolderHeart className="w-5.5 h-5.5 text-emerald-600" />
              <div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Active Electronic Records</h3>
                <p className="text-[10px] text-zinc-400 font-mono">Ledger Count: {records.length}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Query patient / diagnosis..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-lg text-xs border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 outline-none w-36 md:w-48"
                />
              </div>

              {/* Add EHR Button */}
              <button
                onClick={() => {
                  setShowAddForm(true);
                  setSelectedRecord(null);
                }}
                className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer border border-emerald-500"
                id="btn_add_ehr"
              >
                <Plus className="w-3.5 h-3.5" />
                New patient File
              </button>

              <button
                onClick={handleExportEHR}
                className="p-1.5 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-950 text-zinc-600 dark:text-zinc-300 rounded-lg cursor-pointer transition-all"
                title="Download clinical CSV spreadsheet"
                id="btn_export_ehr"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Records Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-950/20 text-zinc-500 font-mono text-[10px] uppercase tracking-wider border-b border-zinc-150 dark:border-zinc-850">
                  <th className="py-3 px-4">Record ID</th>
                  <th className="py-3 px-4">Patient details</th>
                  <th className="py-3 px-4">Clinical Diagnosis</th>
                  <th className="py-3 px-4">Blood & Allergies</th>
                  <th className="py-3 px-4 text-center">attending Specialist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-zinc-400 italic">
                      No clinical patients match your search.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((row) => (
                    <tr 
                      key={row.id} 
                      onClick={() => {
                        setSelectedRecord(row);
                        setShowAddForm(false);
                        setIsEditing(false);
                      }}
                      className={`hover:bg-zinc-55/35 dark:hover:bg-zinc-950/20 cursor-pointer transition-colors ${
                        selectedRecord?.id === row.id ? 'bg-emerald-50/20 dark:bg-emerald-950/10' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-medium text-emerald-600 dark:text-emerald-400">
                        {row.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-zinc-900 dark:text-zinc-50 block">{row.patientName}</span>
                        <span className="text-[10px] text-zinc-400 mt-0.5 block">Age: {row.patientDob} ({row.gender})</span>
                      </td>
                      <td className="py-3.5 px-4 max-w-[190px] truncate font-medium text-zinc-800 dark:text-zinc-250">
                        {row.diagnoses}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="block font-mono text-[9px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-400 px-1.5 py-0.5 rounded w-max">
                          Type: {row.bloodType}
                        </span>
                        <span className="block text-[10px] text-rose-500 font-semibold truncate max-w-[140px] mt-1" title={row.allergies}>
                          Allergies: {row.allergies}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center text-zinc-500 font-medium whitespace-nowrap">
                        {row.doctorName}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Clinical database health banner */}
        <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-150 dark:border-emerald-900/30 rounded-xl text-emerald-800 dark:text-emerald-200 text-xs flex gap-3 select-none leading-relaxed">
          <Lock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Patient Information Privacy Lock Enabled</p>
            <p className="mt-0.5 opacity-90">All medical records, treatment plans, and diagnostic logs adhere strictly to clinical safety protocols. Raw records on the filesystem remain fully encrypted using symmetric salted key systems.</p>
          </div>
        </div>
      </div>

      {/* Detail viewer / Creation Sidebar */}
      <div className="lg:col-span-1">
        {showAddForm ? (
          // Incept EHR form
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-850 pb-3">
              <UserPlus className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Incept Patient EHR</h3>
            </div>

            <form onSubmit={handleCreateEHR} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="p_name">
                  Name *
                </label>
                <input
                  type="text"
                  id="p_name"
                  required
                  placeholder="e.g., Arthur Pendragon"
                  value={newPatient.patientName}
                  onChange={(e) => setNewPatient({ ...newPatient, patientName: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="p_dob">
                    DOB *
                  </label>
                  <input
                    type="date"
                    id="p_dob"
                    required
                    value={newPatient.patientDob}
                    onChange={(e) => setNewPatient({ ...newPatient, patientDob: e.target.value })}
                    className="w-full px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="p_gender">
                    Gender *
                  </label>
                  <select
                    id="p_gender"
                    value={newPatient.gender}
                    onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-Binary">Non-Binary</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="p_phone">
                    Phone (PII)
                  </label>
                  <input
                    type="tel"
                    id="p_phone"
                    placeholder="+1-555"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="p_bloodType">
                    Blood Type
                  </label>
                  <select
                    id="p_bloodType"
                    value={newPatient.bloodType}
                    onChange={(e) => setNewPatient({ ...newPatient, bloodType: e.target.value })}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-850 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="p_allergies">
                  Drug/Food Allergies
                </label>
                <input
                  type="text"
                  id="p_allergies"
                  placeholder="e.g., Codeine, Peanuts, NKA"
                  value={newPatient.allergies}
                  onChange={(e) => setNewPatient({ ...newPatient, allergies: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="p_diag">
                  Clinical Diagnosis
                </label>
                <input
                  type="text"
                  id="p_diag"
                  placeholder="e.g., Hypertension v1, Chronic Patella tendinitis"
                  value={newPatient.diagnoses}
                  onChange={(e) => setNewPatient({ ...newPatient, diagnoses: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1" htmlFor="p_treat">
                  attending treatment Plan
                </label>
                <textarea
                  id="p_treat"
                  rows={2}
                  placeholder="Prescription dosage and therapy regimens..."
                  value={newPatient.treatmentPlan}
                  onChange={(e) => setNewPatient({ ...newPatient, treatmentPlan: e.target.value })}
                  className="w-full p-2 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-850">
                <button
                  type="submit"
                  id="add_ehr_form_submit"
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold cursor-pointer text-center"
                >
                  Create EHR
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-700 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : selectedRecord ? (
          // Detail Patient Record Viewer
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-6 space-y-5 transition-all animate-fade-in">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-600/15 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Stethoscope className="w-5.5 h-5.5" />
                </div>
                <div>
                  <h4 className="font-bold font-sans text-sm text-zinc-900 dark:text-white truncate max-w-[150px]">{selectedRecord.patientName}</h4>
                  <span className="text-[10px] font-mono text-zinc-400 font-semibold uppercase">{selectedRecord.id}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsEditing(!isEditing);
                  setEditFields({
                    diagnoses: selectedRecord.diagnoses,
                    treatmentPlan: selectedRecord.treatmentPlan,
                    allergies: selectedRecord.allergies,
                    notes: selectedRecord.notes || ''
                  });
                }}
                className="py-1.5 px-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-950 dark:hover:bg-zinc-850 border border-zinc-250 dark:border-zinc-800 rounded-lg text-[11px] text-zinc-700 dark:text-zinc-300 font-bold transition-colors inline-flex items-center gap-1 cursor-pointer"
                id="btn_edit_ehr_toggle"
              >
                <Edit3 className="w-3 h-3" />
                {isEditing ? "Cancel" : "Edit File"}
              </button>
            </div>

            {isEditing ? (
              // EDITING VIEW
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 mb-1" htmlFor="edit_allergies">
                    Allergies
                  </label>
                  <input
                    type="text"
                    id="edit_allergies"
                    value={editFields.allergies}
                    onChange={(e) => setEditFields({ ...editFields, allergies: e.target.value })}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-850 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 mb-1" htmlFor="edit_diag">
                    Diagnosis
                  </label>
                  <input
                    type="text"
                    id="edit_diag"
                    value={editFields.diagnoses}
                    onChange={(e) => setEditFields({ ...editFields, diagnoses: e.target.value })}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-850 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 mb-1" htmlFor="edit_treatment">
                    Treatment plan
                  </label>
                  <textarea
                    id="edit_treatment"
                    rows={3}
                    value={editFields.treatmentPlan}
                    onChange={(e) => setEditFields({ ...editFields, treatmentPlan: e.target.value })}
                    className="w-full p-2.5 border border-zinc-200 dark:border-zinc-850 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 mb-1" htmlFor="edit_notes">
                    practitioner Notes
                  </label>
                  <textarea
                    id="edit_notes"
                    rows={2}
                    value={editFields.notes}
                    onChange={(e) => setEditFields({ ...editFields, notes: e.target.value })}
                    className="w-full p-2.5 border border-zinc-200 dark:border-zinc-850 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 outline-none"
                  />
                </div>

                <button
                  onClick={() => handleUpdateClinical(selectedRecord.id)}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold cursor-pointer text-center"
                  id="btn_update_ehr_confirm"
                >
                  Save clinical updates
                </button>
              </div>
            ) : (
              // SHOW DETAIL VIEW
              <div className="space-y-4 text-xs">
                {/* Physical Bio */}
                <div className="grid grid-cols-2 gap-3 p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-150 dark:border-zinc-850">
                  <div>
                    <span className="text-[10px] text-zinc-450 uppercase font-mono block">DOB (Age)</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedRecord.patientDob} ({selectedRecord.gender})</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-450 uppercase font-mono block">Blood Type</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">{selectedRecord.bloodType}</span>
                  </div>
                </div>

                {/* Secure PII contact data */}
                <div className="space-y-1 text-[11px] p-1.5">
                  <span className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">PII Contact (AES Decrypted)</span>
                  <div className="flex items-center gap-1 text-zinc-650 dark:text-zinc-300">
                    <span className="font-semibold">Phone:</span>
                    <span>{selectedRecord.phone}</span>
                  </div>
                  <div className="flex items-center gap-1 text-zinc-650 dark:text-zinc-300 truncate">
                    <span className="font-semibold">Email:</span>
                    <span>{selectedRecord.email}</span>
                  </div>
                </div>

                {/* Allergies Alerts */}
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">Drug Allergies</span>
                  <div className={`p-2.5 rounded-lg font-medium border ${
                    selectedRecord.allergies.toLowerCase() !== 'nka' && selectedRecord.allergies.toLowerCase() !== 'no known allergies'
                      ? 'bg-rose-50 dark:bg-rose-955/20 text-rose-700 dark:text-rose-450 border-rose-150'
                      : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-850'
                  }`}>
                    {selectedRecord.allergies}
                  </div>
                </div>

                {/* Primary Diagnosis */}
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">Active Diagnosis</span>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-200 dark:border-zinc-850 font-bold text-zinc-900 dark:text-zinc-100 text-sm flex items-center justify-between">
                    <span>{selectedRecord.diagnoses}</span>
                  </div>
                </div>

                {/* Treatment plan */}
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">Clinical Treatment plan</span>
                  <p className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl text-zinc-805 dark:text-zinc-300 leading-relaxed font-sans font-medium whitespace-pre-wrap">
                    {selectedRecord.treatmentPlan}
                  </p>
                </div>

                {/* Practitioner notes */}
                {selectedRecord.notes && (
                  <div>
                    <span className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">practitioner Notes</span>
                    <p className="p-3 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30 rounded-xl text-zinc-700 dark:text-zinc-350 italic">
                      {selectedRecord.notes}
                    </p>
                  </div>
                )}

                {/* Chronology fields */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-850 flex items-center justify-between text-[10px] text-zinc-450 font-mono">
                  <span>primary MD: {selectedRecord.doctorName}</span>
                  <span>Synced: {new Date(selectedRecord.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          // Default Prompt Card
          <div className="bg-zinc-50 dark:bg-zinc-950 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl p-8 text-center flex flex-col items-center justify-center h-80 space-y-4 select-none">
            <div className="p-3 bg-zinc-150 dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500 rounded-2xl">
              <Stethoscope className="w-8 h-8" />
            </div>
            <div>
              <h4 className="font-bold font-sans text-sm text-zinc-900 dark:text-white">Clinical File Spotlight</h4>
              <p className="text-xs text-zinc-500 max-w-[190px] mx-auto mt-1 leading-relaxed">Select any active patient from the electronic directory ledger to audit and edit their record, or create a new file.</p>
            </div>
            <button
              onClick={() => {
                setShowAddForm(true);
                setSelectedRecord(null);
                setIsEditing(false);
              }}
              className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-750 dark:bg-zinc-900 dark:hover:bg-zinc-850 dark:border-zinc-800 dark:text-zinc-300 rounded-lg text-xs font-semibold tracking-wide inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              id="btn_prompt_add_patient"
            >
              Add patient
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
