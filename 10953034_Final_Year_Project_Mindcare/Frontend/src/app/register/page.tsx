"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { register, user, isLoading } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoading && user) router.replace("/");
  }, [user, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await register(name, email, password);
      router.replace("/");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-5"
      style={{ background: "linear-gradient(135deg, #E1F5FE 0%, #F3E5F5 100%)" }}
    >
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 rounded-[24px] bg-[#111111] flex items-center justify-center shadow-2xl">
            <Sparkles size={28} color="#FFD54F" />
          </div>
        </div>

        <div className="bg-white p-8 shadow-xl" style={{ borderRadius: 40 }}>
          <h1 className="text-2xl font-extrabold text-[#111111] mb-1">Create your account</h1>
          <p className="text-sm font-bold text-gray-400 mb-8">
            Your safe space starts here. 💜
          </p>

          {error && (
            <div className="mb-5 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {[
              { label: "Your name", value: name, setter: setName, type: "text", placeholder: "Olivia" },
              { label: "Email", value: email, setter: setEmail, type: "email", placeholder: "you@example.com" },
            ].map(({ label, value, setter, type, placeholder }) => (
              <div key={label}>
                <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1 block">
                  {label}
                </label>
                <input
                  type={type}
                  required
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  placeholder={placeholder}
                  className="w-full px-4 py-3 rounded-2xl border-2 text-sm font-bold outline-none transition-all"
                  style={{ border: "2px solid #f3f4f6", color: "#111111", background: "#fafafa" }}
                  onFocus={(e) => (e.target.style.borderColor = "#4DD0E1")}
                  onBlur={(e) => (e.target.style.borderColor = "#f3f4f6")}
                />
              </div>
            ))}

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-gray-500 mb-1 block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full px-4 py-3 rounded-2xl border-2 text-sm font-bold outline-none transition-all pr-12"
                  style={{ border: "2px solid #f3f4f6", color: "#111111", background: "#fafafa" }}
                  onFocus={(e) => (e.target.style.borderColor = "#4DD0E1")}
                  onBlur={(e) => (e.target.style.borderColor = "#f3f4f6")}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-[#111111] text-white font-extrabold text-sm uppercase tracking-wider hover:scale-105 transition-all disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? <Loader2 size={18} className="animate-spin" /> : null}
              {submitting ? "Creating account…" : "Sign Up"}
            </button>
          </form>

          <p className="text-center text-sm font-bold text-gray-400 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-[#111111] underline underline-offset-2">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
