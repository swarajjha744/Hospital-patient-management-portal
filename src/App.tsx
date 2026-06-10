import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ShieldAlert, 
  Building2, 
  Lock, 
  HelpCircle, 
  ClipboardCheck, 
  Stethoscope, 
  Calendar, 
  FileCheck2, 
  Activity, 
  ShieldCheck, 
  ArrowRight,
  Sun,
  Moon,
  Info
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import RegistrationForm from './components/RegistrationForm';
import ChatBot from './components/ChatBot';
import AdminPanel from './components/AdminPanel';
import EHRManager from './components/EHRManager';
import AppointmentScheduler from './components/AppointmentScheduler';
import PrescriptionTracker from './components/PrescriptionTracker';
import SystemLogs from './components/SystemLogs';
import HealthcareLanding from './components/HealthcareLanding';
import PatientDashboard from './components/PatientDashboard';
import { AuthorisedUser } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('clinic_home');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark' || true;
  });
  
  // Auth state
  const [user, setUser] = useState<AuthorisedUser | null>(() => {
    const cached = localStorage.getItem('user_session');
    return cached ? JSON.parse(cached) : null;
  });
  const [authToken, setAuthToken] = useState<string | null>(() => {
    return localStorage.getItem('auth_token') || null;
  });

  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authForm, setAuthForm] = useState({
    username: '',
    password: '',
    fullName: '',
    dob: ''
  });
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState<boolean>(false);

  // Sync dark mode class
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      if (authMode === 'signup') {
        const response = await fetch('/api/auth/patient-register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: authForm.username,
            password: authForm.password,
            name: authForm.fullName,
            dob: authForm.dob
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Identity registration rejected');
        }

        setUser(data.user);
        setAuthToken(data.token);
        localStorage.setItem('user_session', JSON.stringify(data.user));
        localStorage.setItem('auth_token', data.token);
        setShowLoginModal(false);
        setAuthForm({ username: '', password: '', fullName: '', dob: '' });
        setActiveTab('patient_dashboard');
      } else {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: authForm.username,
            password: authForm.password
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Authentication handshake rejected');
        }

        setUser(data.user);
        setAuthToken(data.token);
        localStorage.setItem('user_session', JSON.stringify(data.user));
        localStorage.setItem('auth_token', data.token);
        setShowLoginModal(false);
        setAuthForm({ username: '', password: '', fullName: '', dob: '' });

        // Auto reroute authorized personnel or patients to correct screens
        if (data.user.role === 'admin' || data.user.role === 'volunteer_coord') {
          setActiveTab('submissions');
        } else if (data.user.role === 'doctor') {
          setActiveTab('ehr');
        } else if (data.user.role === 'patient') {
          setActiveTab('patient_dashboard');
        }
      }
    } catch (err: any) {
      setLoginError(err.message || 'Server connection error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setAuthToken(null);
    localStorage.removeItem('user_session');
    localStorage.removeItem('auth_token');
    setActiveTab('clinic_home');
  };

  // Quick preset trigger helper
  const handlePresetTrigger = (u: string, p: string) => {
    setAuthMode('signin');
    setAuthForm({
      username: u,
      password: p,
      fullName: '',
      dob: ''
    });
  };

  // Render the public face of the clinic if on 'clinic_home' (always top-level to organize layout properly at the top of the webpage)
  if (activeTab === 'clinic_home') {
    return (
      <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-emerald-500/30">
        <HealthcareLanding 
          onSignInClick={() => {
            setShowLoginModal(true);
            setLoginError(null);
          }}
          onExploreMoreClick={() => {
            const el = document.getElementById('secure_operational_portal');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          userLoggedIn={!!user}
          onLogout={handleLogout}
          onGoToConsoleClick={() => {
            if (user) {
              if (user.role === 'admin' || user.role === 'volunteer_coord') {
                setActiveTab('submissions');
              } else if (user.role === 'doctor') {
                setActiveTab('ehr');
              } else if (user.role === 'patient') {
                setActiveTab('patient_dashboard');
              } else {
                setActiveTab('appointments');
              }
            } else {
              setShowLoginModal(true);
              setLoginError(null);
            }
          }}
        />

        {/* MODAL DIALOG ON THE HOMEPAGE SYSTEM */}
        {showLoginModal && (
          <div className="fixed inset-0 bg-zinc-950/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-zoom-in">
              <div className="bg-zinc-950 px-6 py-5 border-b border-zinc-850 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-600 rounded-lg">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold font-sans text-sm block text-white">Sanitas Care Portal</h3>
                    <span className="text-[10px] font-mono text-zinc-400">Attending secure connection pipeline</span>
                  </div>
                </div>
                <button 
                  onClick={() => setShowLoginModal(false)}
                  className="text-zinc-400 hover:text-white font-semibold text-lg cursor-pointer animate-pulse px-2"
                  title="Dismiss overlay"
                >
                  ×
                </button>
              </div>

              {/* Login mode selector tabs */}
              <div className="flex border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setLoginError(null);
                  }}
                  className={`flex-grow py-3 text-xs font-bold font-sans transition-all border-b-2 text-center cursor-pointer ${
                    authMode === 'signin'
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold bg-white dark:bg-zinc-950'
                      : 'border-transparent text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300'
                  }`}
                >
                  Sign In Portal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setLoginError(null);
                  }}
                  className={`flex-grow py-3 text-xs font-bold font-sans transition-all border-b-2 text-center cursor-pointer ${
                    authMode === 'signup'
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold bg-white dark:bg-zinc-950'
                      : 'border-transparent text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300'
                  }`}
                >
                  Create Patient Account (Sign Up)
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
                {loginError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-150 dark:border-rose-900 text-rose-700 dark:text-rose-450 rounded-xl text-xs font-medium flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="auth_username">
                    Username Identifier *
                  </label>
                  <input
                    type="text"
                    id="auth_username"
                    required
                    placeholder="e.g. eleanor or custom user"
                    value={authForm.username}
                    onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="auth_password">
                    Security Password *
                  </label>
                  <input
                    type="password"
                    id="auth_password"
                    required
                    placeholder="••••••••"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none"
                  />
                </div>

                {authMode === 'signup' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="auth_fullname">
                        Patient Legal Full Name *
                      </label>
                      <input
                        type="text"
                        id="auth_fullname"
                        required
                        placeholder="e.g. John Doe"
                        value={authForm.fullName}
                        onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="auth_dob">
                        Date of Birth (YYYY-MM-DD) *
                      </label>
                      <input
                        type="text"
                        id="auth_dob"
                        required
                        placeholder="e.g. 1983-11-28"
                        value={authForm.dob}
                        onChange={(e) => setAuthForm({ ...authForm, dob: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  id="btn_modal_auth_submit"
                  disabled={loginLoading}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  {loginLoading ? 'Opening secure connection...' : authMode === 'signup' ? 'Register Patient Console' : 'Access Care Dashboard'}
                </button>

                {/* Patient / Evaluation presets */}
                <div className="pt-4 border-t border-zinc-150 dark:border-zinc-850 space-y-2 text-left">
                  <div className="flex justify-between items-baseline">
                    <span className="block text-[10px] font-mono text-zinc-450 uppercase tracking-widest font-extrabold mb-1">Fast evaluate Patient mock records</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => handlePresetTrigger('eleanor', 'eleanor123')}
                      className="py-1.5 px-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-950 dark:hover:bg-zinc-850 text-zinc-750 dark:text-zinc-350 rounded font-mono font-medium border border-[#E4E4E7] dark:border-zinc-800 cursor-pointer"
                    >
                      Eleanor Vance (eleanor/eleanor123)
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetTrigger('john', 'john123')}
                      className="py-1.5 px-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-950 dark:hover:bg-zinc-850 text-zinc-750 dark:text-zinc-350 rounded font-mono font-medium border border-[#E4E4E7] dark:border-zinc-800 cursor-pointer"
                    >
                      John Marcus (john/john123)
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col lg:flex-row font-sans selection:bg-emerald-500/30">
      {/* Sidebar Component */}
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        user={user}
        onLogout={handleLogout}
        onOpenLogin={() => {
          setShowLoginModal(true);
          setLoginError(null);
        }}
      />

      {/* Main Workspace Frame */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
        
        {/* Workspace Title & Greeting bar */}
        {activeTab !== 'clinic_home' && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Attending Session Code Ledger</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-550">Node v20 Standard</span>
              </div>
              <h1 className="text-3xl font-sans font-extrabold tracking-tight mt-1" id="section_title_display">
                {activeTab === 'submissions' && 'Operational Submissions Board'}
                {activeTab === 'ehr' && 'Attending Electronic Health Records'}
                {activeTab === 'appointments' && 'Clinical Wards Schedules'}
                {activeTab === 'prescriptions' && 'Pharmaceutical Formulation Tracker'}
                {activeTab === 'logs' && 'Operations Authorization Audit Systems'}
                {activeTab === 'patient_dashboard' && 'Secure Personal Patient Console'}
              </h1>
            </div>

            {/* Quick status display */}
            <div className="flex items-center gap-3 self-start md:self-auto">
              {user ? (
                <div className="px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-450 rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Session: {user.role}
                </div>
              ) : (
                <div className="px-3.5 py-1.5 bg-zinc-150 dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-xl text-xs font-mono font-semibold flex items-center gap-2">
                  <Lock className="w-4 h-4 shrink-0" />
                  Clinic Closed Loop Encryption
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dynamic active view router body */}
        <div className="space-y-6 animate-fade-in" id="active_workspace_view">
          
          {/* 2. SECURITY CHECK GATED VIEW ROUTERS */}
          {activeTab === 'submissions' && authToken && user && (user.role === 'admin' || user.role === 'volunteer_coord') && (
            <AdminPanel authToken={authToken} userRole={user.role} />
          )}

          {activeTab === 'ehr' && authToken && user && (user.role === 'admin' || user.role === 'doctor') && (
            <EHRManager authToken={authToken} userRole={user.role} />
          )}

          {activeTab === 'appointments' && (
            <AppointmentScheduler authToken={authToken || ''} userRole={user?.role || 'guest'} />
          )}

          {activeTab === 'prescriptions' && authToken && user && (user.role === 'admin' || user.role === 'doctor') && (
            <PrescriptionTracker authToken={authToken} userRole={user.role} />
          )}

          {activeTab === 'logs' && authToken && user && user.role === 'admin' && (
            <SystemLogs authToken={authToken} />
          )}

          {activeTab === 'patient_dashboard' && authToken && user && user.role === 'patient' && (
            <PatientDashboard 
              authToken={authToken} 
              patientName={user.name} 
              onLogout={handleLogout} 
            />
          )}

          {/* Fallback if view remains empty because user signed out or token decayed */}
          {!user && activeTab !== 'clinic_home' && activeTab !== 'appointments' && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto space-y-4">
              <div className="p-3 bg-rose-500/10 rounded-full text-rose-500">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Operator Session Required</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                The terminal route you is attempting to audit requires professional credentials tokens. Please utilize the Staff Administrator Gate below to open session credentials.
              </p>
              <button
                onClick={() => setShowLoginModal(true)}
                className="py-2.5 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer border border-emerald-500"
              >
                Sign In Credentials
              </button>
            </div>
          )}
        </div>
      </main>

      {/* CLINICAL PORTAL LOGIN DIALOG CONTROL */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-zinc-950/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-zoom-in">
            <div className="bg-zinc-950 px-6 py-5 border-b border-zinc-850 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-600 rounded-lg">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold font-sans text-sm block text-white">Sanitas Care Portal</h3>
                  <span className="text-[10px] font-mono text-zinc-400">Attending secure connection pipeline</span>
                </div>
              </div>
              <button 
                onClick={() => setShowLoginModal(false)}
                className="text-zinc-400 hover:text-white font-semibold text-lg cursor-pointer animate-pulse px-2"
                title="Dismiss overlay"
              >
                ×
              </button>
            </div>

            {/* Login mode selector tabs */}
            <div className="flex border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setLoginError(null);
                }}
                className={`flex-grow py-3 text-xs font-bold font-sans transition-all border-b-2 text-center cursor-pointer ${
                  authMode === 'signin'
                    ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold bg-white dark:bg-zinc-950'
                    : 'border-transparent text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300'
                }`}
              >
                Sign In Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setLoginError(null);
                }}
                className={`flex-grow py-3 text-xs font-bold font-sans transition-all border-b-2 text-center cursor-pointer ${
                  authMode === 'signup'
                    ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-extrabold bg-white dark:bg-zinc-950'
                    : 'border-transparent text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300'
                }`}
              >
                Create Patient Account (Sign Up)
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
              {loginError && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-150 dark:border-rose-900 text-rose-700 dark:text-rose-450 rounded-xl text-xs font-medium flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="auth_username_sub">
                  Username Identifier *
                </label>
                <input
                  type="text"
                  id="auth_username_sub"
                  required
                  placeholder="e.g. eleanor or custom user"
                  value={authForm.username}
                  onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="auth_password_sub">
                  Security Password *
                </label>
                <input
                  type="password"
                  id="auth_password_sub"
                  required
                  placeholder="••••••••"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none"
                />
              </div>

              {authMode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="auth_fullname_sub">
                      Patient Legal Full Name *
                    </label>
                    <input
                      type="text"
                      id="auth_fullname_sub"
                      required
                      placeholder="e.g. John Doe"
                      value={authForm.fullName}
                      onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-650 dark:text-zinc-400 mb-1" htmlFor="auth_dob_sub">
                      Date of Birth (YYYY-MM-DD) *
                    </label>
                    <input
                      type="text"
                      id="auth_dob_sub"
                      required
                      placeholder="e.g. 1983-11-28"
                      value={authForm.dob}
                      onChange={(e) => setAuthForm({ ...authForm, dob: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 text-xs focus:outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                id="btn_modal_auth_submit_sub"
                disabled={loginLoading}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {loginLoading ? 'Opening secure connection...' : authMode === 'signup' ? 'Register Patient Console' : 'Access Care Dashboard'}
              </button>

              {/* Patient / Evaluation presets */}
              <div className="pt-4 border-t border-zinc-150 dark:border-zinc-850 space-y-2 text-left">
                <div className="flex justify-between items-baseline">
                  <span className="block text-[10px] font-mono text-zinc-450 uppercase tracking-widest font-extrabold mb-1">Fast evaluate Patient mock records</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => handlePresetTrigger('eleanor', 'eleanor123')}
                    className="py-1.5 px-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-950 dark:hover:bg-zinc-850 text-zinc-750 dark:text-zinc-350 rounded font-mono font-medium border border-[#E4E4E7] dark:border-zinc-800 cursor-pointer"
                  >
                    Eleanor Vance (eleanor/eleanor123)
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetTrigger('john', 'john123')}
                    className="py-1.5 px-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-950 dark:hover:bg-zinc-850 text-zinc-750 dark:text-zinc-350 rounded font-mono font-medium border border-[#E4E4E7] dark:border-zinc-800 cursor-pointer"
                  >
                    John Marcus (john/john123)
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
