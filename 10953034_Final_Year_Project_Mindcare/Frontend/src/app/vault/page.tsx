'use client';

import { useState, useRef } from 'react';
import { Flame, Wind, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function VaultPage() {
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<'typing' | 'burning' | 'done'>('typing');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleRelease = () => {
    if (!text.trim()) return;
    setPhase('burning');
    setTimeout(() => {
      setText('');
      setPhase('done');
      setTimeout(() => setPhase('typing'), 1800);
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto px-5 pt-8 pb-10 flex flex-col h-[calc(100vh-100px)]">
      
      {/* Header */}
      <header className="flex items-center justify-between mb-8 animate-fade-up">
        <div className="flex items-center gap-4">
          <Link href="/" className="w-10 h-10 bg-white shadow flex items-center justify-center rounded-full hover:scale-105 transition-transform">
            <ArrowLeft size={20} className="text-[#111111]" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-[#111111]">Venting Vault</h1>
            <p className="text-sm font-bold text-gray-500">Your secure, temporary space.</p>
          </div>
        </div>
        
        <button
          onClick={handleRelease}
          disabled={!text.trim() || phase !== 'typing'}
          className="flex items-center gap-2 px-6 py-3 rounded-full font-black text-sm uppercase tracking-wide transition-all disabled:opacity-50 hover:scale-105"
          style={{
            background: text.trim() ? '#111111' : 'white',
            color: text.trim() ? 'white' : '#9ca3af',
            boxShadow: text.trim() ? '0 8px 32px rgba(0,0,0,0.15)' : 'none',
          }}
        >
          <Flame size={18} className={text.trim() ? 'text-yellow-400' : ''} />
          Burn & Release
        </button>
      </header>

      {/* Main Vault Area */}
      <div 
        className={`relative flex-1 bg-white p-8 animate-fade-up transition-all duration-700 w-full mx-auto ${phase === 'burning' ? 'scale-105 blur-md opacity-0' : 'opacity-100'}`}
        style={{
          borderRadius: '40px',
          boxShadow: '0 12px 48px rgba(0,0,0,0.06)',
          border: '4px solid rgba(255,255,255,0.8)'
        }}
      >
        {phase === 'done' && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white rounded-[40px] animate-fade-up pointer-events-none">
            <div className="text-center flex flex-col items-center">
              <div className="w-24 h-24 bg-cyan/20 rounded-full flex justify-center items-center mb-4">
                <Wind size={40} className="text-cyan-500 animate-float" />
              </div>
              <p className="font-extrabold text-2xl text-[#111111]">It's gone.</p>
              <p className="font-bold text-gray-500 text-sm mt-1">You left it behind.</p>
            </div>
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing without holding back..."
          disabled={phase !== 'typing'}
          className="w-full h-full resize-none outline-none text-xl md:text-2xl font-bold leading-relaxed transition-all duration-300"
          style={{
            background: 'transparent',
            color: '#111111',
            caretColor: 'var(--pill-magenta)',
          }}
        />
      </div>

    </div>
  );
}
