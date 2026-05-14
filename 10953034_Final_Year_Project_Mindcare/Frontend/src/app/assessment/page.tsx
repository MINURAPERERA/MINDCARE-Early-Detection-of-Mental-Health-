'use client';

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Mic, MicOff, Upload, ShieldAlert, Sparkles, Loader2, ArrowLeft } from 'lucide-react';
import { assessmentApi } from '@/lib/api';

type AssessmentResult = {
  emotion: string;
  risk_level: string;
  suggested_action: string;
};

type RecordState = 'idle' | 'recording' | 'processing' | 'done' | 'error';

const moodEmojis = [
  { emoji: '🤩', label: 'Amazing' },
  { emoji: '😊', label: 'Good' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '🫠', label: 'Tired' },
  { emoji: '😰', label: 'Stressed' },
];

function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  // RIFF header
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);           // PCM chunk size
  view.setUint16(20, 1, true);            // PCM format
  view.setUint16(22, 1, true);            // mono
  view.setUint32(24, sampleRate, true);   // sample rate
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true);            // block align
  view.setUint16(34, 16, true);           // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  // Convert Float32 → Int16 PCM
  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export default function AssessmentPage() {
  const [recordState, setRecordState] = useState<RecordState>('idle');
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeMood, setActiveMood] = useState<string | null>(null);

  // Web Audio API refs
  const audioCtxRef   = useRef<AudioContext | null>(null);
  const processorRef  = useRef<ScriptProcessorNode | null>(null);
  const streamRef     = useRef<MediaStream | null>(null);
  const pcmBufferRef  = useRef<Float32Array[]>([]);

  const sendAudio = useCallback(async (blob: Blob, filename = 'recording.wav') => {
    setRecordState('processing');
    setResult(null);
    setErrorMsg('');

    try {
      const data = await assessmentApi.analyseVoice(blob, filename);
      setResult(data);
      setRecordState('done');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
      setRecordState('error');
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;

      // Use Web Audio API to capture raw PCM — avoids webm/opus format issues
      const audioCtx = new AudioContext({ sampleRate: 22050 });
      audioCtxRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      // bufferSize 4096, 1 input channel, 1 output channel
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;
      pcmBufferRef.current = [];

      processor.onaudioprocess = (e) => {
        // Copy the channel data (Float32) into our buffer
        const channelData = e.inputBuffer.getChannelData(0);
        pcmBufferRef.current.push(new Float32Array(channelData));
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);

      setRecordState('recording');
    } catch {
      setErrorMsg('Microphone access denied. Please allow mic permissions.');
      setRecordState('error');
    }
  }, []);

  const stopRecording = useCallback(() => {
    // Stop mic tracks
    streamRef.current?.getTracks().forEach((t) => t.stop());

    // Disconnect processor
    processorRef.current?.disconnect();
    audioCtxRef.current?.close();

    // Concatenate all PCM chunks
    const allChunks = pcmBufferRef.current;
    const totalLength = allChunks.reduce((n, c) => n + c.length, 0);
    const combined = new Float32Array(totalLength);
    let offset = 0;
    for (const chunk of allChunks) {
      combined.set(chunk, offset);
      offset += chunk.length;
    }

    // Encode to WAV and send
    const wavBlob = encodeWav(combined, audioCtxRef.current?.sampleRate ?? 22050);
    sendAudio(wavBlob, 'recording.wav');
  }, [sendAudio]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    sendAudio(file, file.name);
    e.target.value = '';
  };

  const reset = () => {
    setRecordState('idle');
    setResult(null);
    setErrorMsg('');
  };

  const isRecording  = recordState === 'recording';
  const isProcessing = recordState === 'processing';


  return (
    <div className="max-w-2xl mx-auto px-5 pt-8 pb-10">
      
      <header className="flex items-center gap-4 mb-8 animate-fade-up">
        <Link href="/" className="w-10 h-10 bg-white shadow flex items-center justify-center rounded-full hover:scale-105 transition-transform">
          <ArrowLeft size={20} className="text-[#111111]" />
        </Link>
        <h1 className="text-2xl font-extrabold text-[#111111]">Voice Check-in</h1>
      </header>

      {recordState === 'idle' && (
        <section className="mb-8 animate-fade-up" style={{ animationDelay: '50ms' }}>
          <h2 className="text-lg font-bold text-[#111111] mb-4">How are you feeling?</h2>
          <div className="flex justify-between md:justify-start gap-4 overflow-x-auto pb-4 hide-scrollbar">
            {moodEmojis.map((mood) => (
              <button
                key={mood.label}
                onClick={() => setActiveMood(mood.label)}
                className={`flex flex-col items-center justify-center gap-2 w-16 h-20 rounded-[20px] transition-all flex-shrink-0 ${
                  activeMood === mood.label ? 'bg-cyan border-2 border-[#111111] scale-110 shadow-lg' : 'bg-white shadow'
                }`}
              >
                <span className="text-3xl filter drop-shadow-sm">{mood.emoji}</span>
                <span className={`text-[10px] font-extrabold uppercase ${activeMood === mood.label ? 'text-[#111111]' : 'text-gray-400'}`}>
                  {mood.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {(recordState === 'idle' || isRecording || isProcessing) && (
        <div className="pill-card bg-white p-8 mb-8 flex flex-col items-center text-center animate-fade-up" style={{ animationDelay: '100ms' }}>
          
          <div className="relative w-32 h-32 mb-6 animate-float flex justify-center items-center">
            <div className="absolute inset-0 bg-yellow-100 rounded-full blur-2xl opacity-60"></div>
            <span className="text-7xl relative z-10 drop-shadow-xl">🧘‍♂️🧠</span>
          </div>

          <h3 className="text-xl font-extrabold text-[#111111] mb-2">Speak your mind</h3>
          <p className="text-gray-500 font-bold text-sm max-w-xs mb-8">
            Tell us how your day has been. Don't worry, we're just listening to the emotion, not the words.
          </p>

          {!isProcessing ? (
            <div className="relative flex items-center justify-center w-full mb-4">
              {isRecording && (
                <>
                  <div className="absolute w-24 h-24 rounded-full bg-magenta/30 animate-pulse-ring" />
                  <div className="absolute w-24 h-24 rounded-full bg-cyan/20 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
                </>
              )}
              
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`relative z-10 w-20 h-20 rounded-[28px] flex items-center justify-center shadow-xl transition-all duration-300 record-btn ${
                  isRecording ? 'bg-magenta scale-110 recording' : 'bg-dark'
                }`}
              >
                {isRecording ? <MicOff size={32} color="white" /> : <Mic size={32} color="white" />}
              </button>
            </div>
          ) : (
             <div className="w-20 h-20 bg-yellow rounded-[28px] flex items-center justify-center shadow-xl mb-4">
               <Loader2 size={32} className="text-[#111111] animate-spin" strokeWidth={3} />
             </div>
          )}

          <p className="font-extrabold text-sm text-[#111111] mb-6">
            {isProcessing ? 'Analysing...' : isRecording ? 'Tap to stop' : 'Tap to start recording'}
          </p>

          {!isRecording && !isProcessing && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 justify-center py-3 px-6 rounded-full border-2 border-[#111111] bg-transparent text-[#111111] font-extrabold text-sm hover:bg-[#111111] hover:text-white transition-colors"
            >
              <Upload size={16} />
              Or upload audio file
            </button>
          )}

          <input type="file" ref={fileInputRef} accept="audio/*,.wav" className="hidden" onChange={handleFileUpload} />
        </div>
      )}

      {recordState === 'done' && result && (
        <div className="animate-fade-up">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="pill-card bg-purple p-6 text-center shadow-lg relative overflow-hidden">
               <div className="absolute right-0 top-0 opacity-20 -translate-y-1/4 translate-x-1/4">
                 <Sparkles size={120} />
               </div>
               <p className="text-[11px] font-black uppercase tracking-widest text-white/70 mb-2 relative z-10">Detected Emotion</p>
               <p className="text-3xl font-black text-white capitalize relative z-10">{result.emotion}</p>
            </div>
            
            <div className={`pill-card p-6 text-center shadow-lg ${result.risk_level.includes('High') ? 'bg-magenta' : result.risk_level.includes('Medium') ? 'bg-purple' : 'bg-cyan'}`}>
               <p className="text-[11px] font-black uppercase tracking-widest text-white/70 mb-2">Risk Level</p>
               <p className="text-3xl font-black text-white">{result.risk_level}</p>
            </div>
          </div>

          {/* Suggested action card */}
          <div className="pill-card bg-white-card p-5 mb-4">
            <p className="text-sm font-extrabold text-[#111111] leading-snug">{result.suggested_action}</p>
          </div>

          {result.risk_level !== 'Low Risk' && (
            <Link href="/support" className="flex items-center justify-center gap-3 w-full py-4 mb-4 rounded-full bg-dark text-white font-extrabold text-lg shadow-xl hover:scale-105 transition-transform">
              <ShieldAlert size={20} className="text-yellow-400" />
              Get Support Now
            </Link>
          )}

          <button onClick={reset} className="w-full py-4 rounded-[28px] border-2 border-[#111111] bg-white text-[#111111] font-extrabold text-sm hover:bg-[#111111] hover:text-white transition-colors">
            Try Another Recording
          </button>
        </div>
      )}

      {recordState === 'error' && (
        <div className="pill-card bg-white p-8 text-center animate-fade-up">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={28} className="text-red-500" />
          </div>
          <h3 className="font-extrabold text-xl text-[#111111] mb-2">Oops, something broke</h3>
          <p className="text-gray-500 font-bold text-sm mb-6">{errorMsg}</p>
          <button onClick={reset} className="px-8 py-3 bg-dark text-white font-extrabold text-sm rounded-full w-full hover:scale-105 transition-all">
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
