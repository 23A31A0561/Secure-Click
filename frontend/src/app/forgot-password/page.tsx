"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Shield, Mail, AlertTriangle, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSuccess(true);
  };

  return (
    <div className="relative min-h-screen bg-background flex flex-col justify-between">
      <Navbar />

      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 glass-panel rounded-2xl p-8 border border-white/10 shadow-2xl relative">
          <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-blue-500 via-sky-400 to-indigo-500 rounded-t-2xl" />
          
          <div className="text-center">
            <div className="mx-auto h-12 w-12 rounded-xl bg-blue-600/10 border border-blue-500/30 flex items-center justify-center text-blue-500">
              <Shield className="h-6 w-6" />
            </div>
            <h2 className="mt-6 text-3xl font-extrabold text-white font-outfit">Reset password</h2>
            <p className="mt-2 text-sm text-slate-400">
              Enter your email address and we will send you a mock recovery link.
            </p>
          </div>

          {success ? (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-5 text-sm text-slate-300 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <CheckCircle2 className="h-5 w-5" />
                <span>Recovery Email Sent</span>
              </div>
              <p>
                We have sent password recovery instructions to <span className="text-white font-mono">{email}</span> (Simulated).
              </p>
              <div className="pt-2">
                <Link href="/login" className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors">
                  Return to login page
                </Link>
              </div>
            </div>
          ) : (
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-5 w-5 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-white/10 bg-surface/50 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors duration-200"
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/20 focus:outline-none transition-all duration-200 cursor-pointer"
                >
                  Send Recovery Email
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      
      <div className="h-10" />
    </div>
  );
}
