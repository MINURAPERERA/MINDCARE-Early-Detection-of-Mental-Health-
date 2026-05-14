"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, Mic, CheckCircle, Loader2, ShieldAlert } from "lucide-react";
import { surveyApi, type SurveyPayload, type SurveyResult, ApiError } from "@/lib/api";

const QUESTIONS = [
  {
    key: "q1_sleep" as const,
    emoji: "😴",
    question: "How would you rate your sleep quality this week?",
    options: ["Great – I slept well", "Okay – a few rough nights", "Poor – mostly restless", "Terrible – barely slept"],
  },
  {
    key: "q2_anxiety" as const,
    emoji: "😰",
    question: "How often have you felt nervous or anxious?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"],
  },
  {
    key: "q3_mood" as const,
    emoji: "😔",
    question: "How often have you felt down, depressed, or hopeless?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"],
  },
  {
    key: "q4_energy" as const,
    emoji: "⚡",
    question: "How often did you feel low on energy or fatigued?",
    options: ["Not at all", "Several days", "More than half the days", "Nearly every day"],
  },
  {
    key: "q5_focus" as const,
    emoji: "🧠",
    question: "How difficult has it been to concentrate on things?",
    options: ["Not difficult at all", "Somewhat difficult", "Very difficult", "Extremely difficult"],
  },
];

const PILL_COLORS = [
  "bg-[#4DD0E1] text-white",     // 0 – Low / best
  "bg-[#FFD54F] text-[#7a6000]", // 1
  "bg-[#CE93D8] text-white",     // 2
  "bg-[#EF9A9A] text-white",     // 3 – High / worst
];

const RISK_CONFIG: Record<string, { bg: string; emoji: string; label: string }> = {
  Low:      { bg: "bg-[#4DD0E1]", emoji: "🌱", label: "Low Risk" },
  Moderate: { bg: "bg-[#CE93D8]", emoji: "💛", label: "Moderate Risk" },
  High:     { bg: "bg-[#EF9A9A]", emoji: "❤️", label: "High Risk" },
};

type Answers = Partial<SurveyPayload>;

export default function SurveyPage() {
  const router = useRouter();
  const [step, setStep] = useState(0); 
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<SurveyResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const q = QUESTIONS[step];
  const current = step < 5 ? (answers[q?.key] ?? null) : null;
  const progress = Math.round((step / QUESTIONS.length) * 100);

  const choose = (val: 0 | 1 | 2 | 3) => {
    if (!q) return;
    setAnswers((a) => ({ ...a, [q.key]: val }));
  };

  const canAdvance = step < QUESTIONS.length && current !== null;

  const advance = async () => {
    if (step < QUESTIONS.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    // Last question — submit
    setSubmitting(true);
    setError("");
    try {
      const payload = answers as SurveyPayload;
      const res = await surveyApi.submit(payload);
      setResult(res);
      setStep(5); // show result
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 5 && result) {
    const cfg = RISK_CONFIG[result.risk_level] ?? RISK_CONFIG.High;
    return (
      <div className="min-h-screen flex items-center justify-center px-5 py-10"
        style={{ background: "linear-gradient(135deg,#E1F5FE 0%,#F3E5F5 100%)" }}>
        <div className="w-full max-w-lg flex flex-col gap-6 animate-fade-up">

          {/* Risk card */}
          <div className={`${cfg.bg} rounded-[40px] p-10 text-white flex flex-col items-center gap-4 text-center shadow-2xl`}>
            <span className="text-6xl">{cfg.emoji}</span>
            <h1 className="text-3xl font-black">{cfg.label}</h1>
            <p className="text-sm font-bold opacity-80">Score: {result.total_score} / 15</p>
          </div>

          {/* Suggested action */}
          <div className="bg-white rounded-[32px] p-6 shadow-lg">
            <p className="font-extrabold text-[#111111] text-lg leading-snug">
              {result.suggested_action}
            </p>
          </div>

          {/* CTA buttons */}
          <button
            onClick={() => router.push("/assessment")}
            className="w-full py-4 rounded-full bg-[#111111] text-white font-extrabold text-sm uppercase tracking-wider hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
            <Mic size={18} />
            Take Voice Assessment for a Complete Picture
          </button>

          {result.risk_level !== "Low" && (
            <button
              onClick={() => router.push("/support")}
              className="w-full py-4 rounded-full bg-magenta text-white font-extrabold text-sm uppercase tracking-wider hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <ShieldAlert size={18} />
              Get Support Now
            </button>
          )}

          <button
            onClick={() => router.push("/")}
            className="w-full py-4 rounded-full bg-white text-[#111111] border-2 border-[#111111] font-extrabold text-sm uppercase tracking-wider hover:scale-105 transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10"
      style={{ background: "linear-gradient(135deg,#E1F5FE 0%,#F3E5F5 100%)" }}>
      <div className="w-full max-w-lg flex flex-col gap-6">

        {/* Header */}
        <div className="flex items-center gap-3 animate-fade-up">
          <button onClick={() => step > 0 ? setStep(s => s - 1) : router.back()}
            className="w-10 h-10 bg-white/70 rounded-full flex items-center justify-center hover:scale-110 transition-all shadow">
            <ChevronLeft size={20} />
          </button>
          <div className="flex-1">
            <p className="text-xs font-black uppercase tracking-wider text-gray-400">
              Question {step + 1} of {QUESTIONS.length}
            </p>
            {/* Progress bar */}
            <div className="mt-1 h-2 bg-white/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#111111] rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question card */}
        <div className="bg-white rounded-[40px] p-8 shadow-xl flex flex-col gap-6 animate-fade-up">
          <div className="text-5xl text-center">{q.emoji}</div>
          <h2 className="text-xl font-extrabold text-[#111111] text-center leading-snug">
            {q.question}
          </h2>

          {/* Pill options */}
          <div className="flex flex-col gap-3">
            {q.options.map((opt, idx) => {
              const val = idx as 0 | 1 | 2 | 3;
              const selected = current === val;
              return (
                <button
                  key={val}
                  onClick={() => choose(val)}
                  className={`w-full py-4 px-6 rounded-full font-extrabold text-sm transition-all hover:scale-[1.02] ${
                    selected
                      ? PILL_COLORS[val] + " shadow-lg scale-[1.02]"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold">
            {error}
          </div>
        )}

        {/* Next / Submit button */}
        <button
          onClick={advance}
          disabled={!canAdvance || submitting}
          className="w-full py-4 rounded-full bg-[#111111] text-white font-extrabold text-sm uppercase tracking-wider hover:scale-105 transition-all disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {submitting ? (
            <><Loader2 size={18} className="animate-spin" /> Analysing…</>
          ) : step === QUESTIONS.length - 1 ? (
            <><CheckCircle size={18} /> Submit Survey</>
          ) : (
            <>Next <ChevronRight size={18} /></>
          )}
        </button>
      </div>
    </div>
  );
}
