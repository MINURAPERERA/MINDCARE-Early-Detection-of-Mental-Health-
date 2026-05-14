'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Mic, Timer, HeartPulse, ShieldAlert, Search, Bell,
  Sparkles, BookOpen, PenTool, PlayCircle,
  LogOut, ClipboardList,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const articles = [
  { id: 1, title: 'Understanding Your Triggers',    time: '5 min read',   icon: BookOpen,    color: 'bg-purple'  },
  { id: 2, title: 'Guided Morning Meditation',       time: '10 min listen', icon: PlayCircle,  color: 'bg-magenta' },
  { id: 3, title: 'The Science of Box Breathing',    time: '7 min read',   icon: BookOpen,    color: 'bg-cyan'    },
];

const RISK_PILL: Record<string, string> = {
  'Low':         'bg-[#4DD0E1] text-white',
  'Low Risk':    'bg-[#4DD0E1] text-white',
  'Medium Risk': 'bg-[#FFD54F] text-[#7a6000]',
  'Moderate':    'bg-[#CE93D8] text-white',
  'High Risk':   'bg-[#EF9A9A] text-white',
  'High':        'bg-[#EF9A9A] text-white',
};

export default function Dashboard() {
  const router   = useRouter();
  const { user, isAuthenticated, logout } = useAuth();

  const [greeting,   setGreeting]   = useState('Good day');
  const [expression, setExpression] = useState('');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');
  }, []);

  useEffect(() => {
    if (!isAuthenticated) router.replace('/login');
  }, [isAuthenticated, router]);

  if (!isAuthenticated || !user) return null; 

  const firstName = (user.name ?? 'Friend').split(' ')[0];

  return (
    <div className="max-w-5/6 mx-auto px-5 pt-8 pb-10">

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 animate-fade-up">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-cyan flex items-center justify-center shadow-lg border-4 border-white/50">
            <span className="text-2xl">👩‍🎤</span>
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">{greeting},</p>
            <h1 className="text-3xl font-extrabold text-[#111111]">{firstName}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => { logout(); router.replace('/login'); }}
            title="Log out"
            className="w-12 h-12 bg-white/60 backdrop-blur-md border-2 border-white/80 rounded-full flex items-center justify-center hover:scale-105 transition-all text-gray-600"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <section className="mb-8 animate-fade-up" style={{ animationDelay: '30ms' }}>
        <h2 className="text-xl font-extrabold text-[#111111] mb-4">Your Latest Results</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {user.latest_voice ? (
            <div className="pill-card bg-white-card p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2 mb-1">
                <Mic size={16} className="text-[#4DD0E1]" />
                <span className="text-xs font-black uppercase tracking-wider text-gray-400">Voice Analysis</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-4 py-1.5 rounded-full text-sm font-extrabold ${RISK_PILL[user.latest_voice.risk_level] ?? 'bg-gray-200 text-gray-600'}`}>
                  {user.latest_voice.risk_level}
                </span>
                <span className="text-xs text-gray-400 font-bold capitalize">{user.latest_voice.emotion}</span>
              </div>
              <p className="text-xs text-gray-400 font-bold">
                {user.latest_voice.suggested_action.slice(0, 80)}…
              </p>
            </div>
          ) : (
            <Link href="/assessment" className="pill-card bg-cyan p-5 flex flex-col gap-2 group">
              <div className="flex items-center gap-2 mb-1">
                <Mic size={16} color="white" />
                <span className="text-xs font-black uppercase tracking-wider text-white/80">Voice Analysis</span>
              </div>
              <p className="font-extrabold text-white text-sm leading-snug">
                Take your first Voice Assessment today! 🎤
              </p>
              <span className="mt-auto text-xs font-bold text-white/60 group-hover:text-white transition-colors">
                Tap to start →
              </span>
            </Link>
          )}

          {user.latest_survey ? (
            <div className="pill-card bg-white-card p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2 mb-1">
                <ClipboardList size={16} className="text-[#CE93D8]" />
                <span className="text-xs font-black uppercase tracking-wider text-gray-400">Survey Score</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-4 py-1.5 rounded-full text-sm font-extrabold ${RISK_PILL[user.latest_survey.risk_level] ?? 'bg-gray-200 text-gray-600'}`}>
                  {user.latest_survey.risk_level}
                </span>
                <span className="text-xs text-gray-400 font-bold">{user.latest_survey.total_score}/15</span>
              </div>
              <p className="text-xs text-gray-400 font-bold">
                {user.latest_survey.suggested_action.slice(0, 80)}…
              </p>
            </div>
          ) : (
            <Link href="/survey" className="pill-card bg-purple p-5 flex flex-col gap-2 group">
              <div className="flex items-center gap-2 mb-1">
                <ClipboardList size={16} color="white" />
                <span className="text-xs font-black uppercase tracking-wider text-white/80">Wellness Survey</span>
              </div>
              <p className="font-extrabold text-white text-sm leading-snug">
                Complete your first Wellness Survey! 📋
              </p>
              <span className="mt-auto text-xs font-bold text-white/60 group-hover:text-white transition-colors">
                Tap to start →
              </span>
            </Link>
          )}

        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-extrabold text-[#111111] mb-4 animate-fade-up" style={{ animationDelay: '50ms' }}>Activities</h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-up" style={{ animationDelay: '100ms' }}>
          <Link href="/assessment" className="pill-card bg-cyan p-5 flex flex-col items-center justify-center aspect-square gap-3 group">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <Mic size={24} color="white" />
            </div>
            <span className="font-bold text-sm">Check-in</span>
          </Link>

          <Link href="/survey" className="pill-card bg-purple p-5 flex flex-col items-center justify-center aspect-square gap-3 group">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <ClipboardList size={24} color="white" />
            </div>
            <span className="font-bold text-sm">Survey</span>
          </Link>

          <Link href="/focus" className="pill-card bg-yellow p-5 flex flex-col items-center justify-center aspect-square gap-3 group">
            <div className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <Timer size={24} className="text-yellow-900" />
            </div>
            <span className="font-bold text-sm text-yellow-900">Focus</span>
          </Link>

          <Link href="/support" className="pill-card bg-magenta p-5 flex flex-col items-center justify-center aspect-square gap-3 group">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <ShieldAlert size={24} color="white" />
            </div>
            <span className="font-bold text-sm">Support</span>
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="pill-card bg-magenta p-8 md:p-10 relative overflow-hidden animate-fade-up" style={{ animationDelay: '250ms' }}>
            <div className="absolute right-0 top-0 opacity-10 translate-x-1/4 -translate-y-1/4">
              <Sparkles size={200} />
            </div>
            <h3 className="text-3xl md:text-4xl font-black leading-tight mb-4 relative z-10">
              &ldquo;You don&apos;t have to control your thoughts. You just have to stop letting them control you.&rdquo;
            </h3>
            <div className="bg-white/20 inline-flex px-4 py-2 rounded-full backdrop-blur-sm relative z-10">
              <span className="font-bold text-sm">— Dan Millman</span>
            </div>
          </div>

          <h2 className="text-xl font-extrabold text-[#111111] mt-2">Self Help Library</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-up" style={{ animationDelay: '300ms' }}>
            {articles.map((article) => (
              <div key={article.id} className="pill-card bg-white-card p-4 flex flex-col gap-4 cursor-pointer">
                <div className={`w-full py-6 rounded-[24px] ${article.color} flex items-center justify-center`}>
                  <article.icon size={32} color="white" className="opacity-80" />
                </div>
                <div>
                  <h4 className="font-extrabold text-[#111111] leading-tight mb-1">{article.title}</h4>
                  <p className="text-xs font-bold text-gray-400 uppercase">{article.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <h2 className="text-xl font-extrabold text-[#111111] animate-fade-up" style={{ animationDelay: '350ms' }}>Quick Vent</h2>

          <div className="pill-card bg-white-card p-6 flex flex-col h-full min-h-[250px] animate-fade-up" style={{ animationDelay: '400ms' }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-purple/10 flex items-center justify-center">
                <PenTool size={18} className="text-purple-600" />
              </div>
              <span className="font-bold text-gray-500">How are you currently feeling?</span>
            </div>

            <textarea
              value={expression}
              onChange={(e) => setExpression(e.target.value.slice(0, 240))}
              placeholder="Type your thoughts here..."
              className="flex-1 w-full resize-none outline-none font-bold text-lg text-[#111111] placeholder-gray-300 bg-transparent"
            />

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
              <span className="text-xs font-extrabold text-gray-400">{expression.length}/240</span>
              <button
                className="bg-dark text-white font-bold text-sm px-6 py-2 rounded-full hover:scale-105 transition-transform"
                onClick={() => setExpression('')}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
