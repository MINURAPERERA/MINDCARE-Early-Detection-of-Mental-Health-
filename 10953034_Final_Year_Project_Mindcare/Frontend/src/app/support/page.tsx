'use client';

import { useState, useEffect, useRef } from 'react';
import { Phone, Filter, ArrowLeft, Heart, Sun, Wind } from 'lucide-react';
import Link from 'next/link';


const crisisLines = [
  {
    name: 'National Institute of Mental Health',
    short: 'NIMH Sri Lanka',
    number: '1926',
    description: '24/7 mental health crisis helpline',
    color: 'bg-magenta',
    icon: Heart
  },
  {
    name: 'Sri Lanka Sumithrayo',
    short: 'Sumithrayo',
    number: '1333',
    description: 'Emotional support & suicide prevention',
    color: 'bg-yellow',
    icon: Sun
  },
];


const PHASES = [
  { label: 'Inhale', duration: 4, scale: 1.45, ring: 'rgba(77, 208, 225, 0.4)' }, 
  { label: 'Hold', duration: 4, scale: 1.45, ring: 'rgba(236, 64, 122, 0.4)' },
  { label: 'Exhale', duration: 4, scale: 1, ring: 'rgba(255, 213, 79, 0.4)' },
  { label: 'Hold', duration: 4, scale: 1, ring: 'rgba(171, 71, 188, 0.4)' },
];


const clinics = [
  { name: 'HOPE Wellness Center', type: 'Online', speciality: 'Psychological and Physiological wellbeing', contact: '+94 77 706 1854' },
  { name: 'Mindful Life Counseling Centre', type: 'In-Person', speciality: 'Depression & Mood Disorders', contact: '+94 70 225 9599' },
  { name: 'Freedom Psychological Counselling Center', type: 'Online', speciality: 'Student Wellness & Burnout', contact: '+94 114 636 004' },
];


function BoxBreathing() {
  const [active, setActive] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(PHASES[0].duration);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phase = PHASES[phaseIdx];

  useEffect(() => {
    if (!active) return;
    setCountdown(phase.duration);
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          setPhaseIdx((p) => (p + 1) % PHASES.length);
          return PHASES[(phaseIdx + 1) % PHASES.length].duration;
        }
        return c - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [active, phaseIdx]);

  const toggle = () => {
    if (active) {
      setActive(false);
      setPhaseIdx(0);
      setCountdown(PHASES[0].duration);
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      setActive(true);
      setPhaseIdx(0);
    }
  };

  return (
    <div className="pill-card bg-dark p-8 md:p-12 flex flex-col items-center gap-8 shadow-2xl overflow-hidden relative" style={{ borderRadius: '48px' }}>
      
      {/* Ambient background glows */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl mix-blend-screen"></div>
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl mix-blend-screen"></div>

      <div className="relative z-10 text-center">
        <h2 className="text-2xl font-black text-white mb-2">
          Box Breathing
        </h2>
        <p className="text-sm font-bold text-gray-400">
          Find your center in 16 seconds
        </p>
      </div>

      {/* Breathing circle */}
      <div className="relative flex items-center justify-center z-10 my-4" style={{ height: 200, width: 200 }}>
        {/* Outer glowing ring that breathes */}
        <div
          className="absolute inset-0 rounded-[48px] border-4 transition-all"
          style={{
            borderColor: phase.ring,
            transform: active ? `scale(${phase.scale})` : 'scale(1)',
            transitionDuration: active ? `${phase.duration * 1000}ms` : '600ms',
            transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
            opacity: active ? 1 : 0.3
          }}
        />
        
        {/* Solid Center Pill */}
        <div
          className="rounded-[40px] flex flex-col items-center justify-center transition-all bg-[#111111] shadow-[0_0_40px_rgba(0,0,0,0.5)] z-20"
          style={{
            width: 130,
            height: 130,
            border: `2px solid ${active ? phase.ring.replace('0.4', '0.8') : 'rgba(255,255,255,0.1)'}`,
            transitionDuration: '600ms',
          }}
        >
          <span className="text-4xl font-black text-white tabular-nums tracking-tighter">
            {active ? countdown : <Wind size={36} className="text-cyan-400 mb-1" />}
          </span>
          <span className={`text-[11px] font-bold uppercase tracking-widest mt-1 ${active ? 'text-white' : 'text-gray-500'}`}>
            {active ? phase.label : 'Ready'}
          </span>
        </div>
      </div>

      <button
        onClick={toggle}
        className="relative z-10 px-10 py-4 w-full max-w-[240px] rounded-full font-black text-sm uppercase tracking-wide transition-all shadow-lg hover:scale-105 active:scale-95"
        style={{
          background: active ? 'white' : 'var(--pill-cyan)',
          color: '#111111'
        }}
      >
        {active ? 'Stop' : 'Start'}
      </button>
    </div>
  );
}


export default function SupportPage() {
  const [filter, setFilter] = useState<'All' | 'Online' | 'In-Person'>('All');
  const filteredClinics = clinics.filter((c) => filter === 'All' || c.type === filter);

  return (
    <div className="max-w-4xl mx-auto px-5 pt-8 pb-10 space-y-8">
      
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-up">
        <div className="flex items-center gap-4">
          <Link href="/" className="w-10 h-10 bg-white shadow flex items-center justify-center rounded-full hover:scale-105 transition-transform">
            <ArrowLeft size={20} className="text-[#111111]" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-[#111111]">Support Tools</h1>
            <p className="text-sm font-bold text-gray-500">You are never alone.</p>
          </div>
        </div>
      </header>

      <section className="animate-fade-up" style={{ animationDelay: '50ms' }}>
        <BoxBreathing />
      </section>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-up" style={{ animationDelay: '100ms' }}>
        
        <div className="md:col-span-6 flex flex-col gap-4">
          <h2 className="text-xl font-extrabold text-[#111111]">Emergency Lines</h2>
          
          {crisisLines.map((line) => (
            <a
              key={line.number}
              href={`tel:${line.number}`}
              className={`pill-card ${line.color} p-6 flex flex-col gap-3 group`}
            >
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <line.icon size={24} className={line.color === 'bg-yellow' ? 'text-[#111111]' : 'text-white'} />
                </div>
                <div className={`px-4 py-1.5 rounded-full font-black text-sm ${line.color === 'bg-yellow' ? 'bg-[#111111] text-yellow-400' : 'bg-white text-[#111111]'}`}>
                  Dial {line.number}
                </div>
              </div>
              <div>
                <h3 className={`font-black text-lg ${line.color === 'bg-yellow' ? 'text-[#111111]' : 'text-white'}`}>
                  {line.short}
                </h3>
                <p className={`text-sm font-bold opacity-80 ${line.color === 'bg-yellow' ? 'text-[#111111]' : 'text-white'}`}>
                  {line.description}
                </p>
              </div>
            </a>
          ))}
        </div>

        <div className="md:col-span-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#111111]">Therapy Directory</h2>
            
            <div className="flex bg-white/50 backdrop-blur-md p-1 rounded-full shadow border-2 border-white">
              {(['All', 'Online'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-xs font-black transition-colors ${filter === f ? 'bg-[#111111] text-white' : 'text-gray-500'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {filteredClinics.map((c, i) => (
              <div key={i} className="pill-card bg-white p-5 hover:scale-[1.02] cursor-pointer" style={{ borderRadius: '24px' }}>
                <div className="flex items-start justify-between">
                  <h3 className="font-extrabold text-[#111111] leading-tight">{c.name}</h3>
                  <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${c.type === 'Online' ? 'bg-cyan/20 text-cyan-800' : 'bg-purple/20 text-purple-800'}`}>
                    {c.type}
                  </span>
                </div>
                <p className="text-xs font-bold text-gray-500 my-2">{c.speciality}</p>
                <a href={`tel:${c.contact.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider bg-gray-100 text-[#111111] px-3 py-1.5 rounded-full mt-1">
                  <Phone size={12} /> {c.contact}
                </a>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
