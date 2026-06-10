import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  ArrowUpRight, 
  ShieldCheck, 
  Activity, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Check, 
  HelpCircle, 
  Play, 
  Pause, 
  ChevronRight, 
  ExternalLink,
  ChevronDown,
  Lock,
  HeartPulse,
  Send,
  Building2,
  Stethoscope,
  Clock
} from 'lucide-react';
import RegistrationForm from './RegistrationForm';
import ChatBot from './ChatBot';
import { DOCTORS, Doctor } from '../data/doctors';

interface HealthcareLandingProps {
  onSignInClick: () => void;
  onExploreMoreClick: () => void;
  userLoggedIn: boolean;
  onLogout: () => void;
  onGoToConsoleClick?: () => void;
}

export default function HealthcareLanding({
  onSignInClick,
  onExploreMoreClick,
  userLoggedIn,
  onLogout,
  onGoToConsoleClick
}: HealthcareLandingProps) {
  // Selected doctor and weekday schedule filters
  const [selectedDoctorName, setSelectedDoctorName] = useState<string | undefined>(undefined);
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('All Days');

  // Telemetry interactive state
  const [criticalLevel, setCriticalLevel] = useState<number>(32);
  const [alertState, setAlertState] = useState<'CRITICAL' | 'MONITORING' | 'NORMAL'>('CRITICAL');
  const [radialAngle, setRadialAngle] = useState<number>(115); // corresponding to 32%
  
  // iPod Telehealth interactive state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [captionIndex, setCaptionIndex] = useState<number>(0);
  const [selectedScreenTab, setSelectedScreenTab] = useState<'video' | 'stats' | 'info'>('video');
  const [heartRate, setHeartRate] = useState<number>(76);
  
  // Live caption transcripts for telehealth simulation
  const telehealthCaptions = [
    "Dr. Evelyn: 'Hello! I am reviewing your fertility and sleep rhythm data now.'",
    "Dr. Evelyn: 'Your cardiovascular activity during resting periods is stabilizing.'",
    "Dr. Evelyn: 'The critical pressure value has dropped to 32% since our last scan.'",
    "Dr. Evelyn: 'I've added the updated treatment plan directly to your secure EHR file.'",
    "Dr. Evelyn: 'Do you have any questions regarding your current cycles or wellness tracker?'",
    "Dr. Evelyn: 'Perfect. Keep logging your symptoms, and I'll see you in our next digital consult!'"
  ];

  // Increment caption index when simulated media is playing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCaptionIndex((prev) => (prev + 1) % telehealthCaptions.length);
        // Simulate minor fluctuations in biometric metrics
        setHeartRate((prev) => {
          const delta = Math.floor(Math.random() * 5) - 2;
          const next = prev + delta;
          return Math.max(68, Math.min(88, next));
        });
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Handle telemetry rotation/interaction
  const handleDialClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    let angle = Math.atan2(y, x) * (180 / Math.PI);
    
    // Normalize to [0, 360]
    if (angle < 0) angle += 360;
    
    // Convert angle to percentage (e.g. 0 to 100)
    // Assuming start angle at bottom-left (~135 deg) and sweeping to bottom-right (~45 deg clock-wise)
    let percent = Math.round((angle / 360) * 100);
    if (percent < 0) percent = 0;
    if (percent > 100) percent = 100;

    setCriticalLevel(percent);
    
    // Auto adjust state based on percentage
    if (percent > 70) {
      setAlertState('CRITICAL');
    } else if (percent > 35) {
      setAlertState('MONITORING');
    } else {
      setAlertState('NORMAL');
    }
  };

  // Scroll smoothly to registration element
  const scrollToPortal = () => {
    const element = document.getElementById('secure_operational_portal');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-white select-none overflow-hidden" id="landing_page_viewport">
      
      {/* =========================================
          1. HEADER NAVIGATION (Sleek minimalist, exactly as shown)
         ========================================= */}
      <header className="w-full bg-zinc-950 text-zinc-100 py-4 px-6 md:px-12 flex items-center justify-between border-b border-zinc-900 sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
        
        {/* Left Side Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-wide text-zinc-450">
          <a href="#product" className="text-zinc-300 hover:text-white transition-colors" id="nav_link_product">Product</a>
          <a href="#security" className="text-zinc-300 hover:text-white transition-colors" id="nav_link_security">Security</a>
          <a href="#news" className="text-zinc-300 hover:text-white transition-colors" id="nav_link_news">News</a>
          <a href="#company" className="text-zinc-300 hover:text-white transition-colors" id="nav_link_company">Company</a>
        </nav>

        {/* Center High-Fidelity Healthcare Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} id="nav_logo_container">
          <div className="relative w-9 h-9 flex items-center justify-center bg-transparent">
            {/* Outer intertwining arcs replicating logo */}
            <svg viewBox="0 0 100 100" className="w-8 h-8 text-zinc-100 fill-none" stroke="currentColor" strokeWidth="11" strokeLinecap="round">
              {/* Back to back double C/D stylized loop */}
              <path d="M 40,25 C 20,25 20,75 40,75 C 50,75 52,65 52,50" />
              <path d="M 60,75 C 80,75 80,25 60,25 C 50,25 48,35 48,50" />
            </svg>
            {/* Center soft wellness light indicator */}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse border border-zinc-950"></span>
          </div>
          <span className="text-sm font-bold tracking-widest text-[#FFF] uppercase font-sans">SANITAS</span>
        </div>

        {/* Right Side Links & Auth triggers */}
        <div className="flex items-center gap-6 text-xs font-semibold">
          {userLoggedIn ? (
            <div className="flex items-center gap-4">
              <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 py-1 px-2.5 rounded-lg font-mono hidden md:inline-block">OPERATOR ONLINE</span>
              {onGoToConsoleClick && (
                <button 
                  onClick={onGoToConsoleClick}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5 border border-emerald-500"
                  id="header_btn_console"
                >
                  <span>Go to Workspace</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button 
                onClick={onLogout}
                className="text-zinc-300 hover:text-white transition-all cursor-pointer font-medium"
                id="header_btn_logout"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <button 
                onClick={onSignInClick}
                className="text-zinc-300 hover:text-white transition-all cursor-pointer font-medium"
                id="header_btn_signin"
              >
                Sign In
              </button>
            </div>
          )}

          <button 
            onClick={scrollToPortal}
            className="hidden sm:inline-block px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 hover:text-zinc-900 rounded-full text-xs font-bold transition-all shadow-md cursor-pointer border border-zinc-250"
            id="header_btn_demo"
          >
            Request a Demo
          </button>
        </div>
      </header>

      {/* =========================================
          2. HEALTH CARE HERO SECTION (With doctor background & premium dark overlays)
         ========================================= */}
      <section className="relative w-full min-h-[580px] md:min-h-[660px] bg-zinc-950 text-white flex items-center justify-between px-6 md:px-16 lg:px-24 py-16 overflow-hidden">
        
        {/* Background clinicians backdrop */}
        <div className="absolute inset-0 z-0 bg-zinc-950">
          <img 
            src="https://images.unsplash.com/photo-1594824813573-246434e33963?auto=format&fit=crop&q=80&w=1200" 
            alt="Lead attending physician in light blue scrubs" 
            className="w-full h-full object-cover object-center lg:object-[right_55%] opacity-55 mix-blend-luminosity brightness-90 transition-all duration-700"
            referrerPolicy="no-referrer"
            onError={(e) => {
              // High performance cached fallback
              e.currentTarget.src = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=1200";
            }}
          />
          {/* Complex linear gradient overlay to ensure ultimate accessibility text contrast on the left side */}
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/95 to-zinc-950/20 md:via-zinc-950/80"></div>
          {/* Subtle medical clinical cool teal light burst from center bottom */}
          <div className="absolute bottom-0 left-[30%] w-[600px] h-[350px] rounded-full bg-emerald-950/20 blur-[130px] mix-blend-screen pointer-events-none"></div>
        </div>

        {/* Hero split layout */}
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          
          {/* Left Hero Content: Copy & CTA */}
          <div className="lg:col-span-7 space-y-6 md:space-y-8 animate-fade-in pr-0 lg:pr-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight shrink-0 text-white leading-[1.1]" id="hero_main_title">
              Modern care,<br />
              made for every<br />
              <span className="text-zinc-100 bg-clip-text text-transparent bg-gradient-to-r from-zinc-100 to-zinc-400">stage of patients</span>
            </h1>

            <p className="max-w-md text-sm md:text-base text-zinc-350 font-normal leading-relaxed text-zinc-400" id="hero_sub_text">
              Personalized health support for your cycle, fertility, mental, wellbeing, and beyond all in one place.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <button 
                onClick={scrollToPortal}
                className="px-8 py-3.5 bg-white text-zinc-950 rounded-full text-sm font-bold shadow-2xl transition-all cursor-pointer hover:bg-zinc-100 active:scale-95 text-center flex items-center justify-center gap-2 border border-zinc-200"
                id="hero_cta_explore"
              >
                <span>Explore more</span>
                <ChevronRight className="w-4 h-4 text-zinc-800" />
              </button>
            </div>

            {/* Trusted by industry leaders logos side by side */}
            <div className="pt-8 md:pt-12 border-t border-zinc-900 space-y-3">
              <span className="block text-[10px] font-mono tracking-widest text-zinc-500 uppercase font-bold">
                Trusted by industry leaders
              </span>
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4 text-zinc-400 opacity-70">
                {/* Prudential Mock */}
                <div className="flex items-center gap-1.5 font-sans font-extrabold text-sm tracking-wide text-zinc-100 cursor-default" title="Partner: Prudential Healthcare">
                  <span className="w-3 h-3 bg-zinc-200 rotate-45 shrink-0"></span>
                  <span className="font-serif">PRUDENTIAL</span>
                </div>
                {/* The Mutual Group Mock */}
                <div className="flex items-center gap-1.5 font-sans font-semibold text-xs tracking-tight text-zinc-100 cursor-default" title="Partner: The Mutual Group">
                  <span className="w-3 h-3 rounded-full border-2 border-zinc-200 shrink-0"></span>
                  <span>The Mutual Group</span>
                </div>
                {/* NEWFRONT */}
                <span className="font-mono font-extrabold text-[#FFF] tracking-wider text-xs cursor-default hover:text-white transition-colors" title="Partner: NEWFRONT Health Division">
                  NEWFRONT
                </span>
                {/* RYZE */}
                <span className="font-serif italic text-[#FFF] font-semibold text-sm tracking-widest cursor-default" title="Partner: RYZE Solutions">
                  RYZE
                </span>
              </div>
            </div>
          </div>

          {/* Right Hero Content: 3D retro-modern Media Device (iPod video style) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end py-6">
            <div 
              id="retro_telehealth_ipod" 
              className="w-72 md:w-80 bg-gradient-to-b from-zinc-50 to-zinc-200 rounded-[2.5rem] p-4 p-b-6 shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.6)] border-4 border-zinc-300 transition-all duration-300 hover:scale-[1.02] flex flex-col items-center"
            >
              
              {/* iPod Screen Segment (Bezel and Viewport) */}
              <div className="w-full bg-zinc-950 rounded-2xl relative overflow-hidden border border-zinc-900 group shadow-inner">
                
                {/* Screen reflection/glare */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none z-20"></div>

                {/* Top Status Bar of Screen */}
                <div className="p-2 border-b border-zinc-900 bg-zinc-950 text-[9px] font-mono text-zinc-500 z-20 relative flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <HeartPulse className="w-3 h-3 text-red-500 animate-pulse shrink-0" />
                    <span>TeleConsult Live</span>
                  </div>
                  <span className="font-semibold text-zinc-400">80GB Synchronized</span>
                  <div className="flex items-center gap-1">
                    <span>{isPlaying ? 'PLAY' : 'PAUS'}</span>
                    <span className="w-2 h-2 rounded bg-emerald-400 inline-block"></span>
                  </div>
                </div>

                {/* Main Screen Content Toggler */}
                <div className="h-44 relative bg-zinc-950 overflow-hidden flex flex-col justify-between">
                  {selectedScreenTab === 'video' ? (
                    <>
                      {/* Tele-Doc visual backdrop */}
                      <img 
                        src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=400" 
                        alt="Physician telehealth specialist consultation advice screen" 
                        className="absolute inset-0 w-full h-full object-cover object-center z-0"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400";
                        }}
                      />
                      {/* Overlay vignette */}
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/40 z-10"></div>
                      
                      {/* Interactive playing screen watermark */}
                      {isPlaying && (
                        <div className="absolute top-2 left-2 bg-red-650 bg-red-600/90 text-white rounded px-1.5 py-0.5 text-[8px] font-bold tracking-widest uppercase animate-pulse flex items-center gap-1 z-10 shadow-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                          <span>LIVE</span>
                        </div>
                      )}

                      {/* Display Biometric Badge */}
                      <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-zinc-300 rounded-lg p-1 text-[8px] font-mono flex flex-col items-end gap-0.5 z-10 border border-zinc-800">
                        <span className="text-zinc-500 uppercase text-[6px] tracking-wider block font-bold">RHYTHM</span>
                        <span className="font-bold text-emerald-450 text-emerald-400">{heartRate} BPM</span>
                      </div>

                      {/* Dynamic Live Subtitles Text overlay */}
                      <div className="w-full p-2 bg-gradient-to-t from-black via-black/80 to-transparent z-15 mt-auto relative text-center">
                        <p className="text-[10px] font-medium leading-snug text-white/95 min-h-[30px] font-sans antialiased text-shadow px-1">
                          {isPlaying ? telehealthCaptions[captionIndex] : "Click the central Silver Button or 'PLAY' below to start consult audio simulation."}
                        </p>
                      </div>
                    </>
                  ) : selectedScreenTab === 'stats' ? (
                    <div className="p-3 bg-zinc-900 text-zinc-300 h-full flex flex-col justify-between font-mono text-[9px] space-y-1">
                      <div className="border-b border-zinc-800 pb-1 flex items-center justify-between text-zinc-100">
                        <span className="font-bold">TELEHEALTH METRICS</span>
                        <ChevronRight className="w-3 h-3 text-emerald-400" />
                      </div>
                      <div className="space-y-1 py-1">
                        <div className="flex justify-between">
                          <span>Patient Cycle Index:</span>
                          <span className="text-emerald-400 font-bold">Stable (0.94)</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Fertility Windows:</span>
                          <span className="text-indigo-400">Peak Active</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Cardio Stress Ref:</span>
                          <span className="text-amber-400">32% Critical</span>
                        </div>
                        <div className="flex justify-between">
                          <span>AES Key Status:</span>
                          <span className="text-zinc-500">AES-256 GCM</span>
                        </div>
                      </div>
                      <div className="text-[7px] text-zinc-500 text-center uppercase tracking-widest pt-1 border-t border-zinc-800">
                        Secure medical telemetry packet
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-zinc-900 text-zinc-350 h-full flex flex-col justify-between text-[9px] font-sans">
                      <div className="border-b border-zinc-800 pb-1 flex items-center gap-1 text-zinc-100 font-bold text-[10px]">
                        <Building2 className="w-3 h-3 text-emerald-500" />
                        <span>Sanitas Core Info</span>
                      </div>
                      <p className="text-[8px] leading-relaxed text-zinc-400 pt-1">
                        Sanitas is a clinical operations cockpit and patient gateway designed to connect medical records (EHR) seamlessly with modern outpatient services.
                      </p>
                      <ul className="text-[8px] text-emerald-400 space-y-0.5 mt-1 font-mono">
                        <li>• Encrypted PII Registries</li>
                        <li>• Multi-user Physician Cockpits</li>
                        <li>• AI Consult FAQ Specialist</li>
                      </ul>
                      <div className="text-[7px] text-zinc-500 text-right uppercase mt-auto">
                        v2.4.0 Production Release
                      </div>
                    </div>
                  )}
                </div>

                {/* Dynamic Playback Progress Bar */}
                <div className="w-full h-1 bg-zinc-850 relative z-20">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-indigo-500 transition-all duration-1000 ease-linear"
                    style={{ width: isPlaying ? `${((captionIndex + 1) / telehealthCaptions.length) * 100}%` : '8%' }}
                  ></div>
                </div>

                {/* Bottom Screen Tab Navigation (Mock screen bar) */}
                <div className="grid grid-cols-3 bg-zinc-950 border-t border-zinc-900 text-center text-[8px] font-mono py-1 text-zinc-500 z-20 relative">
                  <button 
                    onClick={() => setSelectedScreenTab('video')}
                    className={`py-0.5 hover:text-white transition-colors cursor-pointer ${selectedScreenTab === 'video' ? 'text-zinc-150 font-bold border-b border-emerald-400 text-zinc-100' : ''}`}
                  >
                    VIDEO
                  </button>
                  <button 
                    onClick={() => setSelectedScreenTab('stats')}
                    className={`py-0.5 hover:text-white transition-colors cursor-pointer ${selectedScreenTab === 'stats' ? 'text-zinc-150 font-bold border-b border-emerald-400 text-zinc-100' : ''}`}
                  >
                    TELEMETRY
                  </button>
                  <button 
                    onClick={() => setSelectedScreenTab('info')}
                    className={`py-0.5 hover:text-white transition-colors cursor-pointer ${selectedScreenTab === 'info' ? 'text-zinc-150 font-bold border-b border-emerald-400 text-zinc-100' : ''}`}
                  >
                    OVERVIEW
                  </button>
                </div>
              </div>

              {/* iPod Physical Spacer */}
              <div className="h-4"></div>

              {/* Classic Physical Click Wheel */}
              <div className="relative w-44 h-44 rounded-full bg-white shadow-md border-2 border-zinc-200 flex items-center justify-center p-2">
                
                {/* 1. MENU Button (Top) */}
                <button 
                  onClick={() => {
                    const tabs: Array<'video' | 'stats' | 'info'> = ['video', 'stats', 'info'];
                    const nextIndex = (tabs.indexOf(selectedScreenTab) + 1) % tabs.length;
                    setSelectedScreenTab(tabs[nextIndex]);
                  }}
                  className="absolute top-3 font-semibold text-xs text-zinc-500 hover:text-zinc-950 font-sans tracking-wide cursor-pointer active:scale-90 transition-transform"
                  id="clickwheel_btn_menu"
                >
                  MENU
                </button>

                {/* 2. Previous Track Indicator (Left) */}
                <button 
                  onClick={() => {
                    if (isPlaying) {
                      setCaptionIndex((prev) => (prev - 1 + telehealthCaptions.length) % telehealthCaptions.length);
                    }
                  }}
                  className="absolute left-3 text-sm text-zinc-400 hover:text-zinc-800 cursor-pointer active:scale-95 transition-transform"
                  id="clickwheel_btn_prev"
                  title="Previous segment"
                >
                  ⏮
                </button>

                {/* 3. Next Track Indicator (Right) */}
                <button 
                  onClick={() => {
                    if (isPlaying) {
                      setCaptionIndex((prev) => (prev + 1) % telehealthCaptions.length);
                    }
                  }}
                  className="absolute right-3 text-sm text-zinc-400 hover:text-zinc-800 cursor-pointer active:scale-95 transition-transform"
                  id="clickwheel_btn_next"
                  title="Next segment"
                >
                  ⏭
                </button>

                {/* 4. Play / Pause Controls (Bottom) */}
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="absolute bottom-3 text-zinc-500 hover:text-zinc-950 flex flex-col items-center cursor-pointer active:scale-90 transition-transform"
                  id="clickwheel_btn_playpause"
                >
                  <div className="flex items-center gap-1">
                    {isPlaying ? <Pause className="w-3.5 h-3.5 text-zinc-650" /> : <Play className="w-3.5 h-3.5 fill-current text-zinc-650" />}
                  </div>
                </button>

                {/* 5. Center Silver Executive Pressed Button */}
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-16 h-16 rounded-full bg-gradient-to-tr from-zinc-200 via-zinc-100 to-zinc-300 shadow-md hover:brightness-95 active:shadow-inner cursor-pointer border-2 border-white transition-all flex items-center justify-center scale-95"
                  id="clickwheel_btn_central"
                  title="Interactive audio simulation trigger"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-b from-zinc-100 to-zinc-250 border border-zinc-200"></div>
                </button>
              </div>

              {/* Interactive Cue Label underneath iPod */}
              <div className="pt-3 text-[10px] font-mono text-zinc-500 text-center uppercase tracking-widest leading-none flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Click controls to interact</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================
          3. VALUES & TELEMETRY SECTION (Bento Grid)
         ========================================= */}
      <section className="bg-white py-16 md:py-24 px-6 md:px-12 lg:px-24 border-t border-zinc-150">
        <div className="max-w-7xl mx-auto w-full space-y-12">
          
          {/* Header Typography */}
          <div className="space-y-3 max-w-4xl animate-fade-in text-left">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-400 block">
              Your care starts here
            </span>
            <h2 className="text-2xl md:text-3.5xl lg:text-4xl font-extrabold tracking-tight text-zinc-950 font-sans leading-tight">
              We provide individuals with resources and support to ensure they feel confident, knowledgeable, and valued at every stage of their lives.
            </h2>
          </div>

          {/* Bento split grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Bento: Schedule Health Telemetry Card */}
            <div className="lg:col-span-6 bg-[#0E1513] rounded-3xl p-6 md:p-8 space-y-6 hover:shadow-xl transition-all duration-300 border-2 border-[#1B2925] text-white">
              
              <div className="flex items-center justify-between border-b border-[#1B2925] pb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-sans font-bold text-sm tracking-wide text-zinc-100">Schedule Health Telemetry</h3>
                </div>
                <button 
                  onClick={scrollToPortal}
                  className="p-2 border border-[#1B2925] hover:bg-[#1B2925] rounded-xl text-zinc-400 hover:text-white transition-colors"
                  title="Open Portal Inquiry Form"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              {/* Stats block */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Dial Visual on Left */}
                <div className="md:col-span-5 flex flex-col items-center justify-center space-y-3 relative">
                  
                  <div className="relative w-36 h-36 flex items-center justify-center bg-transparent mt-2">
                    
                    {/* SVG Radial Meter */}
                    <svg 
                      onClick={handleDialClick}
                      viewBox="0 0 100 100" 
                      className="w-full h-full transform -rotate-90 select-none cursor-pointer"
                      id="telemetry_svg_dial"
                    >
                      {/* Gray track background bar */}
                      <circle 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        stroke="#131e1a" 
                        strokeWidth="8" 
                        fill="transparent" 
                      />
                      
                      {/* Glowing dynamic path filled based on percentage */}
                      <circle 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        stroke={alertState === 'CRITICAL' ? '#EF4444' : alertState === 'MONITORING' ? '#F59E0B' : '#10B981'} 
                        strokeWidth="8" 
                        fill="transparent" 
                        strokeDasharray="251.2"
                        strokeDashoffset={251.2 - (251.2 * criticalLevel) / 100}
                        strokeLinecap="round"
                        className="transition-all duration-500"
                      />
                    </svg>

                    {/* Numeric percentage in center of Dial */}
                    <div className="absolute text-center select-none cursor-default">
                      <span className="text-3xl font-extrabold tracking-tight text-white block">
                        {criticalLevel}%
                      </span>
                      <span className="text-[10px] font-mono tracking-wider text-zinc-500 uppercase font-semibold">
                        Critical
                      </span>
                    </div>

                    {/* Draggable threshold handle indicator overlay */}
                    <span className="absolute text-[8px] font-bold text-zinc-650 animate-pulse pointer-events-none">
                      ●
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest text-center block">
                    Click ring to adjust stats
                  </span>
                </div>

                {/* Text stats and threshold trigger state on Right */}
                <div className="md:col-span-7 space-y-4">
                  
                  {/* Dropdown Threshold State Trigger */}
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-mono uppercase tracking-widest text-zinc-550 text-zinc-450 font-bold">Alert Trigger Threshold</span>
                    <div className="relative inline-block w-full">
                      <select 
                        value={alertState} 
                        onChange={(e) => {
                          const state = e.target.value as 'CRITICAL' | 'MONITORING' | 'NORMAL';
                          setAlertState(state);
                          if (state === 'CRITICAL') setCriticalLevel(72);
                          else if (state === 'MONITORING') setCriticalLevel(48);
                          else setCriticalLevel(20);
                        }}
                        className="w-full bg-[#131e1a] hover:bg-[#1B2925] text-zinc-250 hover:text-white border border-[#1B2925] px-3.5 py-2 rounded-xl text-xs font-mono font-bold tracking-wider cursor-pointer appearance-none transition-all focus:outline-none"
                      >
                        <option value="CRITICAL">🔴 CRITICAL RED - ALERT</option>
                        <option value="MONITORING">🟡 MONITORING AMBER - WARN</option>
                        <option value="NORMAL">🟢 NORMAL GREEN - ROUTINE</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-zinc-405 text-zinc-400 absolute right-3 top-3 pointer-events-none" />
                    </div>
                  </div>

                  {/* Dynamic description of current physiological warning */}
                  <div className="p-3.5 bg-[#121c19] border border-[#1C2C28] rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 text-zinc-200">
                      <span className={`w-2 h-2 rounded-full ${alertState === 'CRITICAL' ? 'bg-red-500' : alertState === 'MONITORING' ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                      <span className="text-xs font-bold uppercase tracking-wider font-sans">
                        {alertState === 'CRITICAL' && 'Cardiovascular Distress'}
                        {alertState === 'MONITORING' && 'Elevated Stress State'}
                        {alertState === 'NORMAL' && 'Optimal Sleep Rhythms'}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
                      {alertState === 'CRITICAL' && "Biometric telemetry represents high cardiac strain. Dr. Evelyn recommends scheduling immediate outpatient checkup or submitting an inquiry below."}
                      {alertState === 'MONITORING' && "Cortisol activity levels show moderate elevated peaks. Increase fluid hydration and review secure EHR advice files."}
                      {alertState === 'NORMAL' && "Outstanding health parameters detected. Rest sleep quality indices are perfectly synced with regional care benchmarks."}
                    </p>
                  </div>

                </div>

              </div>

              {/* Sparkline waveforms section (animated SVGs representing telemetry graphs) */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                
                {/* Waveform 1: PROGRESSION RATE */}
                <div className="p-3 bg-[#111a17] border border-[#1B2925] rounded-xl space-y-2">
                  <div className="flex items-center justify-between font-mono text-[9px] text-zinc-550 text-zinc-450 uppercase">
                    <span>Progression Rate</span>
                    <span className="text-emerald-400 font-bold">Stable</span>
                  </div>
                  
                  {/* Live simulated waveform SVG progress path */}
                  <div className="h-8 flex items-end">
                    <svg className="w-full h-full text-emerald-500stroke animate-pulse" viewBox="0 0 100 30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M 0,15 Q 10,10 20,25 T 40,8 T 60,22 T 80,12 T 100,15" className="stroke-emerald-400" />
                    </svg>
                  </div>
                  <div className="flex items-baseline justify-between font-mono">
                    <span className="text-sm font-extrabold text-white">0.34 <span className="text-[8px] font-normal text-zinc-500">m/s</span></span>
                    <span className="text-[8px] text-zinc-500">Synced</span>
                  </div>
                </div>

                {/* Waveform 2: INTRACRANIAL PRESSURE */}
                <div className="p-3 bg-[#111a17] border border-[#1B2925] rounded-xl space-y-2">
                  <div className="flex items-center justify-between font-mono text-[9px] text-zinc-550 text-zinc-450 uppercase">
                    <span>Intracranial Pressure</span>
                    <span className={alertState === 'CRITICAL' ? 'text-red-400 font-bold' : alertState === 'MONITORING' ? 'text-amber-400 font-medium' : 'text-emerald-400'}>
                      {criticalLevel} mmHg
                    </span>
                  </div>

                  {/* Intracranial pressure spike wave simulation */}
                  <div className="h-8 flex items-end">
                    <svg className="w-full h-full text-zinc-500 fill-none" viewBox="0 0 100 30" stroke="currentColor" strokeWidth="2">
                      <path 
                        d={alertState === 'CRITICAL' 
                          ? "M 0,25 L 10,25 L 20,2 Z 20,2 L 30,28 L 40,25 L 50,0 T 70,25 L 100,25" 
                          : "M 0,22 L 20,22 L 30,12 L 40,28 L 50,22 L 100,22"
                        } 
                        className={alertState === 'CRITICAL' ? 'stroke-red-400' : alertState === 'MONITORING' ? 'stroke-amber-400' : 'stroke-emerald-400'} 
                      />
                    </svg>
                  </div>
                  <div className="flex items-baseline justify-between font-mono">
                    <span className="text-sm font-extrabold text-white">
                      {alertState === 'CRITICAL' ? '18.4' : alertState === 'MONITORING' ? '14.2' : '11.8'} 
                      <span className="text-[8px] font-normal text-zinc-500"> mmHg</span>
                    </span>
                    <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider">
                      {alertState === 'CRITICAL' ? 'WARN' : 'OK'}
                    </span>
                  </div>
                </div>

              </div>

            </div>

            {/* Right Bento: Value Proposition Columns (Exactly as requested) */}
            <div className="lg:col-span-6 space-y-6">
              
              {/* Item 1: Impactful */}
              <div className="p-6 md:p-8 bg-[#F8FAFC] border border-zinc-200/60 rounded-3xl flex gap-5 hover:border-zinc-300 transition-colors" id="bento_value_1">
                <div className="w-8 h-8 rounded-full bg-zinc-950 text-white flex items-center justify-center font-mono font-bold text-xs shrink-0 shadow-sm">
                  1
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-extrabold text-zinc-900 tracking-tight font-sans">
                    Impactful
                  </h4>
                  <p className="text-xs text-zinc-600 leading-relaxed font-sans font-normal">
                    We aim to impact rural communities through health innovations, education, projects, and funding.
                  </p>
                </div>
              </div>

              {/* Item 2: Equity */}
              <div className="p-6 md:p-8 bg-[#F8FAFC] border border-zinc-200/60 rounded-3xl flex gap-5 hover:border-zinc-300 transition-colors" id="bento_value_2">
                <div className="w-8 h-8 rounded-full bg-zinc-950 text-white flex items-center justify-center font-mono font-bold text-xs shrink-0 shadow-sm">
                  2
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-extrabold text-zinc-900 tracking-tight font-sans">
                    Equity
                  </h4>
                  <p className="text-xs text-zinc-600 leading-relaxed font-sans font-normal">
                    We prioritize health equity for rural communities that are often underserved and overlooked.
                  </p>
                </div>
              </div>

              {/* Item 3: Integrity */}
              <div className="p-6 md:p-8 bg-[#F8FAFC] border border-zinc-200/60 rounded-3xl flex gap-5 hover:border-zinc-300 transition-colors" id="bento_value_3">
                <div className="w-8 h-8 rounded-full bg-zinc-950 text-white flex items-center justify-center font-mono font-bold text-xs shrink-0 shadow-sm">
                  3
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-extrabold text-zinc-900 tracking-tight font-sans">
                    Integrity
                  </h4>
                  <p className="text-xs text-zinc-600 leading-relaxed font-sans font-normal">
                    Any surplus from operations should only be used to support the organization's mission and goals.
                  </p>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* =========================================
          3.5 SPECIALIZED CLINICIANS & TIMETABLE (Dynamic scheduling and day logs)
         ========================================= */}
      <section id="specialized_clinicians" className="bg-zinc-100/50 border-t border-zinc-200 py-16 md:py-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto w-full space-y-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl text-left animate-fade-in">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 border border-emerald-250 py-1 px-2.5 rounded-lg inline-block">
                Hospital attending Schedule
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-950 font-sans leading-tight">
                Specialized Attending Clinicians & Rosters
              </h2>
              <p className="text-xs text-zinc-650 leading-relaxed font-sans">
                Below are our resident medical specialists, complete with their certified medical departments and exact hospital attendance time windows. Select any doctor to directly request an appointment with them during their free slots.
              </p>
            </div>

            {/* Timetable Weekday Filter */}
            <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-bold block">
                Filter Rostered Days
              </span>
              <div className="flex flex-wrap gap-1 bg-zinc-200/60 p-1 rounded-xl border border-zinc-350/40">
                {['All Days', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => {
                  const isActive = selectedDayFilter === day;
                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedDayFilter(day)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        isActive
                          ? 'bg-zinc-950 text-white shadow-sm'
                          : 'text-zinc-600 hover:text-zinc-920 hover:bg-zinc-200/50'
                      }`}
                    >
                      {day.replace('All Days', 'All')}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Doctors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {(() => {
              const filteredDoctors = selectedDayFilter === 'All Days'
                ? DOCTORS
                : DOCTORS.filter(d => d.workDays.includes(selectedDayFilter));

              if (filteredDoctors.length === 0) {
                return (
                  <div className="col-span-1 md:col-span-2 lg:col-span-4 text-center py-10 text-zinc-500 bg-white border border-dashed border-zinc-200 rounded-2xl">
                    No specialist doctors rostered on {selectedDayFilter}. Please select another day tab.
                  </div>
                );
              }

              return filteredDoctors.map((doc) => {
                const isSelected = selectedDoctorName === doc.name;
                const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

                return (
                  <div 
                    key={doc.id}
                    className={`bg-white border text-left p-5 rounded-2xl flex flex-col justify-between gap-5 transition-all duration-300 relative ${
                      isSelected
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md transform scale-[1.01]'
                        : 'border-zinc-200/70 hover:border-zinc-350 shadow-sm'
                    }`}
                  >
                    {/* Selected Badge */}
                    {isSelected && (
                      <span className="absolute -top-2.5 right-4 bg-emerald-600 text-white text-[9px] font-bold py-0.5 px-2 rounded-full flex items-center gap-1 border border-emerald-500 shadow-md">
                        <Check className="w-2.5 h-2.5" />
                        Selected
                      </span>
                    )}

                    <div className="space-y-4">
                      {/* Avatar and Info Header */}
                      <div className="flex items-center gap-3">
                        <img 
                          src={doc.avatar} 
                          alt={doc.name} 
                          className="w-12 h-12 rounded-full object-cover border border-zinc-200 shadow-inner shrink-0"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=250";
                          }}
                        />
                        <div>
                          <h4 className="font-extrabold text-xs text-zinc-900 tracking-tight font-sans">
                            {doc.name}
                          </h4>
                          <span className="text-[10px] bg-emerald-55 border border-emerald-150 text-emerald-700 font-bold px-2 py-0.5 rounded-md inline-block uppercase tracking-wider mt-0.5">
                            {doc.department}
                          </span>
                        </div>
                      </div>

                      {/* Small bio snippet */}
                      <p className="text-[11px] text-zinc-600 font-sans leading-relaxed">
                        {doc.bio}
                      </p>

                      {/* Weekday Visual Matrix & Specific Attending Times */}
                      <div className="bg-zinc-50 border border-zinc-150 p-3 rounded-xl space-y-2">
                        <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase block">
                          Weekly Attendance Day Slots
                        </span>
                        
                        {/* Attendance days grid bar */}
                        <div className="grid grid-cols-6 gap-1 text-center">
                          {weekdays.map(w => {
                            const isAttending = doc.workDays.includes(w);
                            return (
                              <div 
                                key={w} 
                                title={`${doc.name} attends on ${w}: ${isAttending ? 'Yes' : 'No'}`}
                                className={`text-[8px] font-extrabold py-1.5 rounded-md ${
                                  isAttending
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-zinc-200/50 text-zinc-400'
                                }`}
                              >
                                {w.substring(0, 3)}
                              </div>
                            );
                          })}
                        </div>

                        {/* Attending Hours */}
                        <div className="flex items-center justify-between text-[10px] text-zinc-600 pt-1 border-t border-zinc-100 font-sans">
                          <span className="font-medium text-zinc-500">Practice Hours:</span>
                          <span className="font-bold text-zinc-900 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-emerald-600" />
                            {doc.workHours}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Book Now Button */}
                    <button
                      onClick={() => {
                        setSelectedDoctorName(doc.name);
                        // Smoothly scroll down to the secure operational portal where the RegistrationForm lies
                        const target = document.getElementById('secure_operational_portal');
                        if (target) {
                          target.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-emerald-700 text-white hover:bg-emerald-650 border border-emerald-500 shadow-sm animate-pulse'
                          : 'bg-zinc-950 text-white hover:bg-zinc-800'
                      }`}
                    >
                      <span>Request Consultation</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </section>

      {/* =========================================
          4. SECURE PORTAL & REGISTRY (Underpinned operations integration)
         ========================================= */}
      <section id="secure_operational_portal" className="bg-zinc-50 border-t border-zinc-200 py-16 md:py-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Patient Registration & Inbound Submissions Gateway */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2 text-left mb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-600">
                Gate 1 — Intake Registry
              </span>
              <h3 className="text-2xl font-extrabold text-zinc-900 tracking-tight font-sans">
                Patient Outpatient & Volunteer Gateway
              </h3>
              <p className="text-xs text-zinc-500 max-w-lg leading-relaxed font-sans">
                Durable Firestore data persistence captures submissions directly. Authorized medical staff members can immediately log in to access, secure, and update these records in the admin console.
              </p>
            </div>

            <RegistrationForm 
              selectedDoctorName={selectedDoctorName}
              onClearSelectedDoctor={() => setSelectedDoctorName(undefined)}
            />
          </div>

          {/* Right: AI Clinical Representative Specialist Chat */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2 text-left mb-4">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#6366F1] text-indigo-600">
                Gate 2 — Health Specialist Assistant
              </span>
              <h3 className="text-2xl font-extrabold text-zinc-900 tracking-tight font-sans">
                Virtual Nurse Specialist FAQ Node
              </h3>
              <p className="text-xs text-zinc-500 leading-relaxed font-sans">
                Ask questions regarding clinical policies, pediatric care slots, vaccination timings, or volunteer options. Powered securely via sandboxed API structures.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-2.5">
              <h4 className="font-bold text-xs text-zinc-800 uppercase tracking-wider flex items-center gap-1.5 font-mono">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                Operational System Integration
              </h4>
              <p className="text-xs text-zinc-600 leading-relaxed font-sans">
                This portal connects clinical forms with our <strong className="text-emerald-600">EHR record keeper</strong> system. Try submitting a clinical contact to see it logged live!
              </p>
              <div className="text-[10px] text-zinc-450 text-zinc-400 font-mono bg-zinc-50 p-2.5 rounded-xl border border-zinc-150 leading-relaxed">
                <span className="font-bold text-zinc-600 uppercase tracking-widest block mb-1">Clinic Access Key Presets</span>
                • Clinician (MD): <strong className="text-zinc-650 text-zinc-600 bg-zinc-200/50 py-0.5 px-1.5 rounded">doctor</strong> (doctor123)<br />
                • Administrator: <strong className="text-zinc-650 text-zinc-600 bg-zinc-200/50 py-0.5 px-1.5 rounded">admin</strong> (admin123)
              </div>
            </div>

            <ChatBot />
          </div>

        </div>
      </section>

      {/* Simple footer badge */}
      <footer className="bg-zinc-900 text-zinc-500 py-8 px-6 text-center border-t border-zinc-800 text-xs font-mono">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-600 text-white flex items-center justify-center font-bold font-sans text-xs">S</div>
            <span className="font-sans font-bold text-zinc-300">SANITAS CLINICAL CRYPTO-COCKPIT</span>
          </div>
          <p>© 2026 Sanitas Healthcare Solutions. Encrypted closed-loop patient tracking. HIPAA Compliant.</p>
        </div>
      </footer>

    </div>
  );
}
