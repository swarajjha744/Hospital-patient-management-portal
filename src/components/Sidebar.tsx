import React from 'react';
import { 
  Building2, 
  UserSquare2, 
  Stethoscope, 
  Calendar, 
  FileCheck2, 
  ClipboardList, 
  Activity, 
  Sun, 
  Moon, 
  ShieldCheck, 
  LogOut,
  Sparkles
} from 'lucide-react';
import { AuthorisedUser } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  user: AuthorisedUser | null;
  onLogout: () => void;
  onOpenLogin: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  user,
  onLogout,
  onOpenLogin
}: SidebarProps) {
  
  const menuItems = [
    { id: 'clinic_home', label: 'Public Portal', icon: Sparkles, roles: ['guest', 'admin', 'doctor', 'volunteer_coord', 'patient'] },
    { id: 'patient_dashboard', label: 'My Patient Console', icon: UserSquare2, roles: ['patient'] },
    { id: 'submissions', label: 'Inbound Submissions', icon: ClipboardList, roles: ['admin', 'volunteer_coord'] },
    { id: 'ehr', label: 'Clinical EHR Files', icon: Stethoscope, roles: ['admin', 'doctor'] },
    { id: 'appointments', label: 'Clinics Calendar', icon: Calendar, roles: ['admin', 'doctor', 'volunteer_coord'] },
    { id: 'prescriptions', label: 'Prescription Tracking', icon: FileCheck2, roles: ['admin', 'doctor'] },
    { id: 'logs', label: 'System Audit Logs', icon: Activity, roles: ['admin'] },
  ];

  const allowedMenuItems = menuItems.filter(item => {
    if (!user) {
      return item.roles.includes('guest');
    }
    return item.roles.includes(user.role);
  });

  return (
    <aside id="sanitas_sidebar" className="w-full lg:w-72 bg-zinc-900 border-b lg:border-b-0 lg:border-r border-zinc-800 text-zinc-100 flex flex-col justify-between p-6 shrink-0 shadow-lg">
      <div className="space-y-8">
        {/* Header Branding */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-600 rounded-xl text-white shadow-md shadow-emerald-900/30">
            <Building2 className="w-6 h-6 stroke-[2]" />
          </div>
          <div>
            <span className="text-lg font-sans font-extrabold tracking-tight block">SANITAS CARE</span>
            <span className="text-[10px] font-mono font-medium tracking-wider text-emerald-400 uppercase">Hospital & Operations</span>
          </div>
        </div>

        {/* Tab Items */}
        <nav className="space-y-1.5">
          <span className="block text-[10px] font-mono font-medium uppercase tracking-widest text-zinc-500 mb-3 ml-2">NAVIGATION VIEW</span>
          {allowedMenuItems.map((item) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar_tab_${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full py-3 px-4 rounded-xl flex items-center gap-3.5 transition-all text-sm font-medium border cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 border-emerald-600 text-white shadow-md shadow-emerald-950/25 font-semibold'
                    : 'bg-transparent border-transparent text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
                }`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Settings & Auth */}
      <div className="mt-8 pt-6 border-t border-zinc-800 space-y-4">
        {/* Dark Mode toggle */}
        <div className="flex items-center justify-between px-2">
          <span className="text-xs text-zinc-400 font-medium">Visual Interface Mode</span>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-colors cursor-pointer text-zinc-300"
            id="sidebar_dark_mode_toggle"
            title="Toggle theme mode"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-400" />}
          </button>
        </div>

        {/* Auth section */}
        {user ? (
          <div className="p-3 bg-zinc-800/40 rounded-xl border border-zinc-800 shadow-inner flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-500/25 flex items-center justify-center text-emerald-400 font-bold border border-emerald-500/30">
                {user.name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <span className="text-xs font-semibold block text-zinc-200 truncate">{user.name}</span>
                <span className="text-[10px] font-mono text-zinc-500 block uppercase tracking-wider truncate">
                  {user.role === 'admin' && 'Administrator'}
                  {user.role === 'doctor' && 'Clinician (MD)'}
                  {user.role === 'volunteer_coord' && 'Volunteer Coordinator'}
                  {user.role === 'patient' && 'Patient (Console)'}
                </span>
              </div>
            </div>
            
            <button
              onClick={onLogout}
              className="w-full py-2 px-3 bg-zinc-800 hover:bg-red-950/40 border border-zinc-700 hover:border-red-900/50 hover:text-red-300 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              id="sidebar_btn_logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out Securely
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={onOpenLogin}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm rounded-xl transition-all shadow p-1 flex items-center justify-center gap-2 cursor-pointer border border-emerald-500"
              id="sidebar_btn_auth_portal"
            >
              <ShieldCheck className="w-4 h-4" />
              Staff Administrator Gate
            </button>
            <div className="p-2.5 bg-zinc-950/50 rounded-lg border border-dashed border-zinc-850 text-[10px] text-zinc-500 select-none leading-relaxed">
              <span className="font-semibold text-zinc-400 uppercase tracking-widest block mb-1">TEST LOGIN PRESETS</span>
              <div className="grid grid-cols-1 gap-1">
                <div>Admin: <span className="font-mono text-zinc-300">admin / admin123</span></div>
                <div>MD Physician: <span className="font-mono text-zinc-300">doctor / doctor123</span></div>
                <div>Coordinator: <span className="font-mono text-zinc-300">volunteer_coord / volunteer123</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
