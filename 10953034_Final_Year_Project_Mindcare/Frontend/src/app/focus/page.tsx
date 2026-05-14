'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Play, Pause, RotateCcw, Coffee, CheckCircle2, ArrowLeft, Plus } from 'lucide-react';

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function formatTime(s: number) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  return `${m}:${sec}`;
}

const RADIUS = 88;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const initialTasks = [
  'Review lecture notes',
  'Complete assignment draft',
  'Read chapter 3',
];

export default function FocusPage() {
  const [isWork, setIsWork] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(WORK_SECONDS);
  const [running, setRunning] = useState(false);
  const [taskList, setTaskList] = useState(initialTasks.map((t) => ({ text: t, done: false })));
  const [newTask, setNewTask] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = isWork ? WORK_SECONDS : BREAK_SECONDS;
  const progress = 1 - Math.max(0, Math.min(1, secondsLeft / total));
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const tick = useCallback(() => {
    setSecondsLeft((s) => {
      if (s <= 1) {
        setRunning(false);
        setIsWork((w) => !w);
        return isWork ? BREAK_SECONDS : WORK_SECONDS;
      }
      return s - 1;
    });
  }, [isWork]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(tick, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, tick]);

  const reset = () => {
    setRunning(false);
    setSecondsLeft(isWork ? WORK_SECONDS : BREAK_SECONDS);
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    setTaskList((l) => [...l, { text: newTask.trim(), done: false }]);
    setNewTask('');
  };

  const toggleTask = (i: number) =>
    setTaskList((l) => l.map((t, idx) => idx === i ? { ...t, done: !t.done } : t));

  return (
    <div className="max-w-4xl mx-auto px-5 pt-8 pb-10">
      <header className="flex items-center gap-4 mb-8 animate-fade-up">
        <Link href="/" className="w-10 h-10 bg-white shadow flex items-center justify-center rounded-full hover:scale-105 transition-transform">
          <ArrowLeft size={20} className="text-[#111111]" />
        </Link>
        <h1 className="text-2xl font-extrabold text-[#111111]">Study Focus</h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        <div className="md:col-span-6 flex flex-col gap-6 animate-fade-up" style={{ animationDelay: '50ms' }}>
          
          <div className="pill-card bg-dark p-8 md:p-10 flex flex-col items-center justify-center relative shadow-2xl overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-magenta/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan/20 rounded-full blur-3xl"></div>

            <div className="flex bg-white/10 rounded-full p-1 mb-8 relative z-10 w-full max-w-[200px] justify-between">
              <button
                onClick={() => { setIsWork(true); setRunning(false); setSecondsLeft(WORK_SECONDS); }}
                className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-colors ${isWork ? 'bg-cyan text-[#111111]' : 'text-white'}`}
              >
                Focus
              </button>
              <button
                onClick={() => { setIsWork(false); setRunning(false); setSecondsLeft(BREAK_SECONDS); }}
                className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-colors ${!isWork ? 'bg-yellow text-[#111111]' : 'text-white'}`}
              >
                Break
              </button>
            </div>

            <div className="relative flex items-center justify-center mb-10 z-10" style={{ width: 220, height: 220 }}>
              <svg width="220" height="220" className="absolute inset-0">
                <circle cx="110" cy="110" r={RADIUS} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="16" />
                <circle
                  cx="110" cy="110" r={RADIUS}
                  fill="none"
                  stroke={isWork ? 'var(--pill-magenta)' : 'var(--pill-cyan)'}
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  className="timer-circle transition-all duration-1000 ease-in-out"
                />
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-5xl font-black text-white tabular-nums tracking-tighter">
                  {formatTime(secondsLeft)}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-2">
                  {isWork ? 'Deep Work' : 'Resting'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-6 z-10">
              <button
                onClick={reset}
                className="w-12 h-12 rounded-full border-2 border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors text-white"
              >
                <RotateCcw size={20} />
              </button>
              
              <button
                onClick={() => setRunning((r) => !r)}
                className="w-16 h-16 rounded-[24px] bg-yellow text-[#111111] flex items-center justify-center shadow-[0_4px_24px_rgba(255,213,79,0.3)] hover:scale-110 transition-transform"
              >
                {running ? <Pause size={28} className="fill-[#111111]" /> : <Play size={28} className="fill-[#111111] ml-1" />}
              </button>
              
              <button
                onClick={() => { setIsWork((w) => !w); reset(); }}
                className="w-12 h-12 rounded-full border-2 border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors text-white"
              >
                <Coffee size={18} />
              </button>
            </div>
          </div>

        </div>

        <div className="md:col-span-6 flex flex-col gap-4 animate-fade-up" style={{ animationDelay: '100ms' }}>
          
          <h2 className="text-xl font-extrabold text-[#111111] mb-2">Today's Tasks</h2>

          <div className="pill-card bg-white p-2 pl-4 flex items-center gap-3">
             <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                placeholder="What needs to be done?"
                className="flex-1 bg-transparent outline-none font-bold text-sm text-[#111111] placeholder-gray-400"
              />
              <button
                onClick={addTask}
                className="w-10 h-10 bg-cyan text-[#111111] rounded-[16px] flex flex-shrink-0 items-center justify-center hover:scale-105 transition-transform"
              >
                <Plus size={20} strokeWidth={3} />
              </button>
          </div>

          <div className="flex flex-col gap-2 mt-2">
            {taskList.map((task, i) => (
              <div 
                key={i} 
                className={`pill-card p-4 flex items-center gap-4 cursor-pointer transition-all ${task.done ? 'bg-gray-100/50 opacity-60' : 'bg-white'}`}
                onClick={() => toggleTask(i)}
                style={{ borderRadius: '24px' }}
              >
                <div 
                  className={`w-6 h-6 rounded-full flex items-center justify-center border-2 flex-shrink-0 transition-colors ${
                    task.done ? 'bg-green border-green' : 'border-gray-300'
                  }`}
                >
                  {task.done && <CheckCircle2 size={14} color="white" strokeWidth={3} />}
                </div>
                <span className={`font-bold text-sm ${task.done ? 'text-gray-400 line-through' : 'text-[#111111]'}`}>
                  {task.text}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
