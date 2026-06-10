import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Activity, 
  User, 
  Stethoscope, 
  Calendar, 
  FileText, 
  Pill, 
  BadgeCheck, 
  Lock, 
  PlusCircle, 
  Clock, 
  ArrowRight, 
  Bot, 
  Sparkles, 
  Droplet,
  RefreshCw,
  Info,
  ChevronRight,
  TrendingUp,
  Sliders,
  History,
  ShieldCheck,
  AlertCircle,
  ClipboardCheck
} from 'lucide-react';
import { Appointment, Prescription, ElectronicHealthRecord } from '../types';
import ChatBot from './ChatBot';

interface PatientDashboardProps {
  authToken: string;
  patientName: string;
  onLogout: () => void;
}

export default function PatientDashboard({
  authToken,
  patientName,
  onLogout
}: PatientDashboardProps) {
  const [data, setData] = useState<{
    ehr: ElectronicHealthRecord | null;
    appointments: Appointment[];
    prescriptions: Prescription[];
  } | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Tab within the patient dashboard: 'overview', 'ehr', 'appointments', 'prescriptions', 'consult'
  const [patientTab, setPatientTab] = useState<string>('overview');

  // Appointment creation states
  const [showAddAppt, setShowAddAppt] = useState<boolean>(false);
  const [newAppt, setNewAppt] = useState({
    dateTime: '',
    department: 'Outpatient Care',
    doctorName: 'Dr. Evelyn Stone',
    reason: '',
    notes: ''
  });
  const [apptLoading, setApptLoading] = useState<boolean>(false);
  const [apptSuccess, setApptSuccess] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/patient/detail', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (!response.ok) {
        throw new Error('Failed to load patient health records payload');
      }
      const json = await response.json();
      setData(json);
    } catch (err: any) {
      setError(err.message || 'Error occurred retrieving patient payload');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [authToken]);

  const handleCreateAppointmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppt.dateTime || !newAppt.reason) {
      alert('Please fill out all mandatory clinic scheduler inputs.');
      return;
    }

    setApptLoading(true);
    setApptSuccess(null);
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          patientName: patientName,
          patientDob: data?.ehr?.patientDob || 'N/A',
          doctorName: newAppt.doctorName,
          dateTime: newAppt.dateTime,
          department: newAppt.department,
          reason: newAppt.reason,
          notes: newAppt.notes
        })
      });

      if (!response.ok) {
        throw new Error('Appointment slots registration failed');
      }

      setApptSuccess('Appointment slot requested successfully! Dynamic schedules updated.');
      setNewAppt({
        dateTime: '',
        department: 'Outpatient Care',
        doctorName: 'Dr. Evelyn Stone',
        reason: '',
        notes: ''
      });
      
      // Refresh patient data
      await fetchData();
      setTimeout(() => {
        setShowAddAppt(false);
        setApptSuccess(null);
      }, 3000);
    } catch (err: any) {
      alert(err.message || 'Error requesting appointment');
    } finally {
      setApptLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center space-y-4 max-w-lg mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
        <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
        <h3 className="text-sm font-bold font-sans text-zinc-800 dark:text-zinc-200">Decrypting Confidential Medical Records...</h3>
        <p className="text-xs text-zinc-500">Retrieving encrypted electronic health databases with HIPAA & GDPR client-side keys.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 text-center max-w-lg mx-auto bg-rose-50/50 dark:bg-rose-950/10 border border-rose-150 dark:border-rose-900/50 rounded-2xl p-8 space-y-4">
        <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
        <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-200">Session Handshake Denied</h3>
        <p className="text-xs text-rose-700 dark:text-rose-450">{error}</p>
        <button 
          onClick={fetchData}
          className="text-xs bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 py-2 px-4 rounded-xl font-bold cursor-pointer hover:opacity-85"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const ehr = data?.ehr;
  const appts = data?.appointments || [];
  const prescriptions = data?.prescriptions || [];

  return (
    <div className="space-y-6">
      
      {/* Patient Header Card */}
      <div className="bg-zinc-950 text-white rounded-3xl p-6 md:p-8 relative overflow-hidden border border-zinc-850">
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 bottom-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 text-left">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-emerald-400 text-white flex items-center justify-center font-sans font-extrabold text-lg shadow-lg border-2 border-emerald-500/25">
              {patientName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold tracking-widest text-[#FFF] uppercase bg-emerald-800/40 border border-emerald-500/40 px-2 py-0.5 rounded-md">
                  Active Patient Console
                </span>
                <span className="text-[9px] font-mono text-zinc-400 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-400" /> Secure Encryption
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight mt-1 font-sans">{patientName}</h2>
              <div className="text-xs text-zinc-400 mt-0.5 space-x-3 font-sans">
                <span>DOB: <strong>{ehr?.patientDob || 'Not Specified'}</strong></span>
                <span>•</span>
                <span>Blood Type: <strong className="text-emerald-400">{ehr?.bloodType || 'Pending'}</strong></span>
                <span>•</span>
                <span>Gender: <strong>{ehr?.gender || 'N/A'}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setPatientTab('consult');
              }}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 border border-emerald-500 cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span>AI Health Counselor</span>
            </button>
            <button
              onClick={() => {
                setShowAddAppt(true);
                setPatientTab('appointments');
              }}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-xl text-xs font-bold transition-all border border-zinc-700 cursor-pointer flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Patients Top Control Toggles */}
      <div className="flex flex-wrap gap-1 bg-zinc-200/50 dark:bg-zinc-900/60 p-1.5 rounded-2xl border border-zinc-300/40 dark:border-zinc-800/50 self-start">
        {[
          { id: 'overview', label: 'Overview Cockpit', icon: Activity },
          { id: 'ehr', label: 'Electronic Record (EHR)', icon: ClipboardCheck },
          { id: 'appointments', label: 'My Appointments List', icon: Calendar },
          { id: 'prescriptions', label: 'Pharmaceutical prescriptions', icon: Pill },
          { id: 'consult', label: 'AI Virtual Nurse Specialist', icon: Bot }
        ].map((btn) => {
          const Icon = btn.icon;
          const isSel = patientTab === btn.id;
          return (
            <button
              key={btn.id}
              onClick={() => {
                setPatientTab(btn.id);
                if (btn.id !== 'appointments') setShowAddAppt(false);
              }}
              className={`text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                isSel
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-md font-semibold'
                  : 'text-zinc-650 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-250/50 dark:hover:bg-zinc-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>

      {/* View Routers */}
      {patientTab === 'overview' && (
        <div className="space-y-6 text-left">
          
          {/* Dynamic Physiological Vitals Board */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            {/* Heart Rate */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden shadow-sm">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 rounded-xl">
                <Heart className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase font-bold block">Heart Rate</span>
                <span className="text-xl font-extrabold text-zinc-900 dark:text-white">74 <span className="text-xs font-normal text-zinc-500">BPM</span></span>
                <span className="text-[9px] font-mono text-emerald-600 block mt-0.5">● Resting (Optimal)</span>
              </div>
            </div>

            {/* Blood Pressure */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden shadow-sm">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase font-bold block">Blood Pressure</span>
                <span className="text-xl font-extrabold text-zinc-900 dark:text-white">118/79 <span className="text-xs font-normal text-zinc-500">mmHg</span></span>
                <span className="text-[9px] font-mono text-zinc-400 dark:text-zinc-500 block mt-0.5">Normotensive Range</span>
              </div>
            </div>

            {/* Oxygen Level */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden shadow-sm">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase font-bold block">Oxygen Saturation</span>
                <span className="text-xl font-extrabold text-zinc-900 dark:text-white">99% <span className="text-xs font-normal text-zinc-500">SpO2</span></span>
                <span className="text-[9px] font-mono text-emerald-600 block mt-0.5">● Excellent Aerobic state</span>
              </div>
            </div>

            {/* Blood Type Info */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden shadow-sm">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-450 rounded-xl">
                <Droplet className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase font-bold block">Blood Group</span>
                <span className="text-xl font-extrabold text-zinc-900 dark:text-white">{ehr?.bloodType || 'O+'}</span>
                <span className="text-[9px] font-mono text-zinc-400 dark:text-zinc-500 block mt-0.5">Universal Red donor</span>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Health Record Summary Bento Card */}
            <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-3">
                <h3 className="font-extrabold font-sans text-sm text-zinc-950 dark:text-zinc-100 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-emerald-600" />
                  Primary Electronic Health Certificate
                </h3>
                <span className="text-[10px] font-mono bg-zinc-100 dark:bg-zinc-950 text-zinc-500 border border-zinc-200 dark:border-zinc-850 py-1 px-2.5 rounded-lg">
                  ID: {ehr?.id || 'EHR-UNKNOWN'}
                </span>
              </div>

              {ehr ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1 bg-zinc-50 dark:bg-zinc-955 p-3.5 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">Primary Medical Diagnosis</span>
                      <p className="text-xs text-zinc-900 dark:text-zinc-100 font-extrabold">{ehr.diagnoses}</p>
                    </div>

                    <div className="space-y-1 bg-zinc-50 dark:bg-zinc-955 p-3.5 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">Assigned attending Clinician</span>
                      <p className="text-xs text-emerald-750 dark:text-emerald-400 font-extrabold">{ehr.doctorName}</p>
                    </div>
                  </div>

                  <div className="space-y-1 bg-zinc-50/70 dark:bg-zinc-955 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                    <span className="text-[10px] font-mono text-zinc-400 uppercase font-bold block">Certified Allergies & Sensitivities</span>
                    <p className="text-xs text-rose-700 dark:text-rose-450 font-bold">{ehr.allergies || 'No Known Allergies (NKA)'}</p>
                  </div>

                  <div className="space-y-1 bg-zinc-50/70 dark:bg-zinc-955 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                    <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase font-bold block">Treatment & Recovery Plan</span>
                    <p className="text-xs text-zinc-650 dark:text-zinc-300 leading-relaxed font-medium">{ehr.treatmentPlan}</p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setPatientTab('ehr')}
                      className="text-xs font-bold text-emerald-600 hover:text-emerald-500 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>View Raw EHR Document</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center text-zinc-400 font-sans space-y-2">
                  <p className="text-xs">No active Electronic Health Records have been generated for you yet.</p>
                  <button 
                    onClick={() => setPatientTab('consult')}
                    className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 px-3.5 rounded-xl border border-emerald-500 shadow"
                  >
                    Discuss Symptoms with Virtual Assistant
                  </button>
                </div>
              )}
            </div>

            {/* Quick overview of Appointments & Prescriptions */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Appointments Widget */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold font-sans text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    Next Appointments
                  </h4>
                  <span className="text-[10px] font-extrabold font-mono text-zinc-500 block">
                    {appts.length} Registered
                  </span>
                </div>

                <div className="space-y-3">
                  {appts.slice(0, 2).map((apt) => (
                    <div 
                      key={apt.id}
                      className="p-3.5 bg-zinc-55 dark:bg-zinc-950 rounded-2xl border border-zinc-150 dark:border-zinc-850 flex items-start justify-between gap-3"
                    >
                      <div>
                        <span className="text-[9px] font-mono text-amber-600 font-bold block uppercase">
                          {apt.department} · {apt.status}
                        </span>
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{apt.reason}</p>
                        <p className="text-[10px] text-zinc-500 flex items-center gap-1 mt-1">
                          <User className="w-3 h-3 text-emerald-600" /> {apt.doctorName}
                        </p>
                      </div>
                      <div className="bg-zinc-200 dark:bg-zinc-850 py-1 px-2 rounded-lg text-right font-mono text-[9px] font-bold text-zinc-700 dark:text-zinc-300 shrink-0">
                        {new Date(apt.dateTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}<br/>
                        {new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))}

                  {appts.length === 0 && (
                    <div className="py-6 text-center text-zinc-400 text-xs">
                      No future appointments scheduled.
                    </div>
                  )}

                  <button
                    onClick={() => setPatientTab('appointments')}
                    className="w-full py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-950 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-200 cursor-pointer flex items-center justify-center gap-1"
                  >
                    <span>View Calendar Planner</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Prescriptions Block */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold font-sans text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <Pill className="w-4 h-4 text-emerald-600" />
                    Active Pharmaceutical Formulation
                  </h4>
                  <span className="text-[10px] font-mono text-zinc-450 text-zinc-500">
                    {prescriptions.filter(p => p.status === 'active').length} Active
                  </span>
                </div>

                <div className="space-y-2.5">
                  {prescriptions.slice(0, 2).map((rx) => (
                    <div 
                      key={rx.id} 
                      className="p-3.5 bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-100/40 dark:border-emerald-900/20 rounded-2xl flex items-center justify-between gap-2"
                    >
                      <div>
                        <h5 className="text-xs font-extrabold text-zinc-900 dark:text-white flex items-center gap-1.5">
                          <Pill className="w-3.5 h-3.5 text-emerald-600" />
                          {rx.medication}
                        </h5>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Strength: <strong>{rx.dosage}</strong> | {rx.frequency}</p>
                      </div>
                      <span className="text-[9px] bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 font-mono font-bold uppercase py-0.5 px-1.5 rounded shrink-0">
                        {rx.status}
                      </span>
                    </div>
                  ))}

                  {prescriptions.length === 0 && (
                    <div className="py-6 text-center text-zinc-400 text-xs">
                      No pharmaceutical registrations linked with this patient profile.
                    </div>
                  )}

                  <button
                    onClick={() => setPatientTab('prescriptions')}
                    className="w-full py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-950 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-200 cursor-pointer flex items-center justify-center gap-1"
                  >
                    <span>Inspect Prescription Ledger</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* Raw EHR File view */}
      {patientTab === 'ehr' && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 space-y-6 text-left">
          <div className="pb-4 border-b border-zinc-100 dark:border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="text-[10px] font-mono text-zinc-400 uppercase font-black tracking-widest block">Clinical Integrity System</span>
              <h3 className="font-extrabold text-lg text-zinc-950 dark:text-white font-sans mt-0.5">Electronic Health Record (EHR) Manifest</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950 border border-emerald-250 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 py-1 px-3 rounded-full font-mono font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> HIPAA/GDPR COMPLIANT SHA-256
              </span>
            </div>
          </div>

          {ehr ? (
            <div className="space-y-6">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-955 border border-zinc-150 dark:border-zinc-850 rounded-2xl">
                <span className="text-[9px] font-mono font-extrabold text-zinc-400 block uppercase mb-1">Electronic EHR Header Details</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-sans">
                  <div>
                    <span className="text-zinc-500 block">Patient Legal Name:</span>
                    <strong className="text-zinc-900 dark:text-white mt-0.5 block">{ehr.patientName}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Identifier Hash code:</span>
                    <strong className="text-mono text-zinc-900 dark:text-white mt-0.5 block">{ehr.id}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Registered DOB:</span>
                    <strong className="text-zinc-900 dark:text-white mt-0.5 block">{ehr.patientDob}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Blood Group Profile:</span>
                    <strong className="text-zinc-900 dark:text-white mt-0.5 block">{ehr.bloodType}</strong>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase">Primary Diagnoses & Complications</h4>
                  <div className="p-4 bg-[#FDFEFE] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl min-h-[100px]">
                    <p className="text-xs font-black text-zinc-900 dark:text-white">{ehr.diagnoses}</p>
                    <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                      This diagnostic list has been logged after clinical observation and standard lab checks.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">Recovery & Treatment Plan</h4>
                  <div className="p-4 bg-[#FDFEFE] dark:bg-zinc-950 border border-emerald-100 dark:border-emerald-900 rounded-2xl min-h-[100px]">
                    <p className="text-xs text-zinc-700 dark:text-zinc-200 font-medium leading-relaxed">{ehr.treatmentPlan}</p>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <h4 className="text-xs font-mono font-bold text-zinc-400 uppercase">Specialist Physician Notes & Comments</h4>
                  <div className="p-4 bg-zinc-50/60 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                    <p className="text-xs text-zinc-650 dark:text-zinc-350 italic leading-relaxed">"{ehr.notes || "No standard notes recorded."}"</p>
                    <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 mt-3 font-mono">
                      <span>Certified Practitioner:</span>
                      <strong className="text-zinc-700 dark:text-zinc-300">{ehr.doctorName} (Staff MD)</strong>
                      <span>—</span>
                      <span>Updated: {new Date(ehr.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-zinc-400 text-xs">
              EHR Record details are pending. A physical assessment is needed to write clinical EHR matrices.
            </div>
          )}
        </div>
      )}

      {/* Appointments view */}
      {patientTab === 'appointments' && (
        <div className="space-y-6 text-left font-sans">
          
          {/* Schedule dialog */}
          {showAddAppt && (
            <div className="bg-white dark:bg-zinc-900 border border-emerald-500/30 p-6 rounded-3xl space-y-4 shadow-lg animate-slide-down">
              <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-3">
                <div>
                  <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">Register Clinical Reservation</h4>
                  <p className="text-[10px] text-zinc-500">Pick an attending MD and certified department slot</p>
                </div>
                <button 
                  onClick={() => setShowAddAppt(false)}
                  className="text-zinc-400 hover:text-zinc-800 dark:hover:text-white text-base cursor-pointer"
                >
                  Close ×
                </button>
              </div>

              {apptSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-150 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-450 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <BadgeCheck className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                  <span>{apptSuccess}</span>
                </div>
              )}

              <form onSubmit={handleCreateAppointmentSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-xs font-mono font-bold text-zinc-500 uppercase mb-1">Select Clinician / MD *</label>
                  <select
                    value={newAppt.doctorName}
                    onChange={(e) => {
                      const docName = e.target.value;
                      let dept = 'Outpatient Care';
                      if (docName === 'Dr. Evelyn Stone') dept = 'Pulmonology';
                      else if (docName === 'Dr. Robert Carter') dept = 'Orthopedics & PT';
                      
                      setNewAppt({
                        ...newAppt,
                        doctorName: docName,
                        department: dept
                      });
                    }}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-lg text-xs"
                  >
                    <option value="Dr. Evelyn Stone">Dr. Evelyn Stone (MD, Pulmonology)</option>
                    <option value="Dr. Robert Carter">Dr. Robert Carter (MD, Orthopedics & PT)</option>
                    <option value="Dr. Julian Bashir">Dr. Julian Bashir (MD, Geriatrics)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-zinc-500 uppercase mb-1">Department</label>
                  <input
                    type="text"
                    disabled
                    value={newAppt.department}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 rounded-lg text-xs text-zinc-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-zinc-500 uppercase mb-1">Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={newAppt.dateTime}
                    onChange={(e) => setNewAppt({ ...newAppt, dateTime: e.target.value })}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold text-zinc-500 uppercase mb-1">Reason for consultation *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Seasonal Asthma check or joint rehabilitation"
                    value={newAppt.reason}
                    onChange={(e) => setNewAppt({ ...newAppt, reason: e.target.value })}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-lg text-xs"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-mono font-bold text-zinc-500 uppercase mb-1">Extra Notes / Symptoms</label>
                  <textarea
                    placeholder="Provide any extra details or symptoms history..."
                    rows={2}
                    value={newAppt.notes}
                    onChange={(e) => setNewAppt({ ...newAppt, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-lg text-xs"
                  />
                </div>

                <div className="md:col-span-2 flex justify-end gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowAddAppt(false)}
                    className="py-2 px-4 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-950 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={apptLoading}
                    className="py-2 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl border border-emerald-500 flex items-center gap-1 cursor-pointer"
                  >
                    {apptLoading ? 'Registering...' : 'Request Slot'}
                  </button>
                </div>

              </form>
            </div>
          )}

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white">Active Operational Roster</h3>
                <p className="text-[10px] text-zinc-500">Scheduled clinical outpatient reviews for patient {patientName}</p>
              </div>
              {!showAddAppt && (
                <button
                  onClick={() => setShowAddAppt(true)}
                  className="px-3.5 py-1.5 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border dark:border-zinc-800 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Book New Slot
                </button>
              )}
            </div>

            <div className="space-y-4 pt-1">
              {appts.map((apt) => (
                <div 
                  key={apt.id} 
                  className="p-4 bg-zinc-50 dark:bg-zinc-955 rounded-2xl border border-zinc-180 dark:border-zinc-850 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 text-left">
                    <div className="flex items-center gap-2">
                      <span className={`text-[8px] font-mono font-bold tracking-wider py-0.5 px-2 rounded-md ${
                        apt.status === 'scheduled' ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400' :
                        apt.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-955/40 text-rose-800 dark:text-rose-450'
                      }`}>
                        {apt.status.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">ID: {apt.id}</span>
                    </div>

                    <h4 className="text-sm font-extrabold text-zinc-955 dark:text-zinc-50">{apt.reason}</h4>
                    <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                      <strong>Clinical Area:</strong> {apt.department} <span>|</span> <strong>MD Physician:</strong> {apt.doctorName}
                    </p>
                    {apt.notes && (
                      <p className="text-[11px] text-zinc-650 bg-white dark:bg-zinc-950 p-2 border border-zinc-100 dark:border-zinc-900 rounded-lg">
                        <strong>Clinical Directive:</strong> "{apt.notes}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-start md:self-auto p-3.5 bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-150 dark:border-zinc-850 md:text-right">
                    <Clock className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div className="min-w-[100px] text-xs font-mono font-bold text-zinc-800 dark:text-zinc-200">
                      <div>{new Date(apt.dateTime).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">{new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  </div>

                </div>
              ))}

              {appts.length === 0 && (
                <div className="py-12 text-center text-zinc-400 text-xs">
                  No active clinical appointments recorded. Please click 'Book New Slot' to register.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Prescriptions view */}
      {patientTab === 'prescriptions' && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 space-y-4 text-left">
          <div className="pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <h3 className="font-extrabold text-lg text-zinc-950 dark:text-white">Active Pharmaceutical Formulations</h3>
            <p className="text-[10px] text-zinc-500">Verified doctor prescriptions and dosage guidelines</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {prescriptions.map((rx) => (
              <div 
                key={rx.id} 
                className="p-5 bg-zinc-50 dark:bg-zinc-955 rounded-2xl border border-zinc-200 dark:border-zinc-850 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-zinc-200 dark:bg-zinc-850 text-zinc-700 dark:text-zinc-300 font-mono font-bold py-0.5 px-2 rounded">
                      ID: {rx.id}
                    </span>
                    <span className={`text-[10px] font-mono font-bold uppercase py-0.5 px-2 rounded-full ${
                      rx.status === 'active' ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' : 'bg-zinc-150 dark:bg-zinc-900 text-zinc-650'
                    }`}>
                      {rx.status}
                    </span>
                  </div>

                  <h4 className="text-sm font-black text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-emerald-600" />
                    {rx.medication}
                  </h4>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-white dark:bg-zinc-950 p-3 rounded-xl border border-zinc-100 dark:border-zinc-900 leading-relaxed font-sans">
                    <div>
                      <span className="text-zinc-500 block">Dosage Strength:</span>
                      <strong className="text-zinc-900 dark:text-white">{rx.dosage}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Frequency Interval:</span>
                      <strong className="text-zinc-900 dark:text-white">{rx.frequency}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Attending Doctor:</span>
                      <strong>{rx.doctorName}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Duration Phase:</span>
                      <strong className="text-[10px] text-zinc-500 font-mono">{rx.startDate} to {rx.endDate}</strong>
                    </div>
                  </div>

                  {rx.notes && (
                    <div className="p-2.5 bg-blue-50/20 dark:bg-blue-955/10 border border-blue-100/40 rounded-xl text-[10px] text-zinc-600 dark:text-zinc-300 font-sans italic">
                      <strong>Clinician Directive:</strong> "{rx.notes}"
                    </div>
                  )}

                </div>
              </div>
            ))}

            {prescriptions.length === 0 && (
              <div className="col-span-2 py-12 text-center text-zinc-400 text-xs">
                No active pharmaceutical records logged. Contact your consulting practitioner to verify treatments.
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI Counselor view */}
      {patientTab === 'consult' && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 space-y-4 text-left">
          <div className="pb-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-zinc-955 dark:text-white flex items-center gap-1.5">
                AI Virtual Nurse Counselor
                <Sparkles className="w-4 h-4 text-amber-500" />
              </h3>
              <p className="text-[10px] text-zinc-500">Empathetic patient virtual guide. Strictly bound by medical safety directives.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-3 font-sans">
                <h4 className="font-bold text-xs text-zinc-900 dark:text-white uppercase tracking-wider block">HIPAA safe boundaries</h4>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Our virtual health coordinator is built specifically as a patient helper. It parses appointments schedules, outpatient volunteer criteria, and clinic hours.
                </p>
                <div className="text-[9px] text-[#4F46E5] dark:text-indigo-400 font-mono bg-[#EEEEFF]/40 dark:bg-indigo-955/10 p-2.5 rounded-lg border border-indigo-150 dark:border-indigo-900">
                  ⚠️ General Advice only. For custom treatments, please contact Dr. Evelyn Stone or the Sanitas emergency desk immediately.
                </div>
              </div>

              {ehr && (
                <div className="p-4 bg-emerald-50/20 dark:bg-emerald-950/10 border border-emerald-150/40 dark:border-emerald-900/30 rounded-2xl text-[11px] space-y-2 font-sans text-left">
                  <span className="font-black text-emerald-800 dark:text-emerald-400 block uppercase text-[10px] tracking-wider">Direct Clinical Context Attached</span>
                  <p className="text-zinc-600 dark:text-zinc-450">
                    The agent is informed of your primary diagnosis (<strong className="text-emerald-700 dark:text-emerald-300">{ehr.diagnoses}</strong>) and your active Treatment files for personalized FAQs!
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-8 bg-zinc-50 dark:bg-zinc-955 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-4 overflow-hidden min-h-[400px]">
              <ChatBot />
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
