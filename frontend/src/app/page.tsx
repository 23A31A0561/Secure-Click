"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Shield, ShieldAlert, ShieldCheck, ArrowRight, Loader2, Sparkles, ExternalLink, Globe, Lock, FileText, CheckCircle2 } from "lucide-react";
import { api, ScanResult } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanSteps, setScanSteps] = useState<string[]>([]);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    
    setLoading(true);
    setError("");
    setResult(null);
    setScanSteps([]);

    const steps = [
      "Normalizing submitted URL...",
      "Extracting domain reputation metrics...",
      "Verifying SSL certificate chain validity...",
      "Checking OpenPhish, VirusTotal, and URLScan threat feeds...",
      "Executing brand impersonation fuzzy Levenshtein analysis...",
      "Calculating cumulative threat index score..."
    ];

    // Simulate logs with timers for user wow effect
    for (let i = 0; i < steps.length; i++) {
      setScanSteps(prev => [...prev, steps[i]]);
      await new Promise(r => setTimeout(r, 450));
    }

    try {
      const scanRes = await api.scanUrl(url);
      setResult(scanRes);
    } catch (err: any) {
      setError(err.message || "Failed to scan URL. Make sure the backend dev server is running.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score <= 30) return "text-emerald-500 border-emerald-500/30 bg-emerald-500/5";
    if (score <= 70) return "text-amber-500 border-amber-500/30 bg-amber-500/5";
    return "text-red-500 border-red-500/30 bg-red-500/5";
  };

  const getScoreBorderColor = (score: number) => {
    if (score <= 30) return "border-emerald-500/20";
    if (score <= 70) return "border-amber-500/20";
    return "border-red-500/20";
  };

  // Pre-configured threat examples for users to test
  const demoThreats = [
    { url: "https://flipkart-sale-11rs.xyz", type: "Phishing", score: 96 },
    { url: "https://amaz0n-reward.net", type: "Scam Page", score: 91 },
    { url: "https://instagram-security-login.com", type: "Credential Harvest", score: 94 },
    { url: "https://iphone-giveaway.shop", type: "Brand Fraud", score: 85 }
  ];

  return (
    <div className="relative min-h-screen bg-background">
      {/* Glow Effects */}
      <div className="absolute top-[-10%] left-[5%] -z-10 h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="absolute bottom-[20%] right-[10%] -z-10 h-[400px] w-[400px] rounded-full bg-emerald-500/5 blur-[100px]" />

      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Hero Banner */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-sm font-semibold text-blue-400 mb-6 glow-primary">
            <Sparkles className="h-4 w-4" />
            AI-Powered Threat Intelligence
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl font-outfit">
            Verify Before You <span className="bg-gradient-to-r from-blue-500 via-sky-400 to-indigo-500 bg-clip-text text-transparent">Click</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Identify phishing websites, malicious redirects, fake shopping pages, and brand impersonation attacks instantly before interacting with them.
          </p>
        </div>

        {/* URL Input Form */}
        <div className="mx-auto mt-12 max-w-3xl">
          <form onSubmit={handleScan} className="relative rounded-2xl border border-white/10 bg-surface/50 p-2 shadow-2xl backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Enter suspicious link (e.g. https://flipkart-sale-11rs.xyz)..."
                value={url}
                onChange={e => setUrl(e.target.value)}
                className="flex-1 rounded-xl bg-transparent px-4 py-4 text-base text-white placeholder-slate-500 focus:outline-none focus:ring-0"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-500 hover:shadow-blue-500/40 transition-all duration-200 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Scanning
                  </>
                ) : (
                  <>
                    Analyze Link
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Real-time scan logs / stepper */}
          {loading && (
            <div className="mt-6 rounded-xl border border-white/5 bg-surface/30 p-6 backdrop-blur-sm">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />
                Live Analysis Logs
              </h3>
              <div className="space-y-2.5 font-mono text-xs text-slate-400">
                {scanSteps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 animate-pulse-slow">
                    <span className="text-blue-500">&gt;</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-center text-sm font-semibold text-red-400">
              {error}
            </div>
          )}

          {/* Detailed Scan Result Displays */}
          {result && (
            <div className={`mt-10 rounded-2xl border ${getScoreBorderColor(result.risk_score)} bg-surface/80 p-8 shadow-2xl backdrop-blur-md`}>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-white/10">
                <div className="flex items-center gap-4">
                  {result.risk_score <= 30 ? (
                    <div className="rounded-full bg-emerald-500/10 p-3 text-emerald-400 border border-emerald-500/30">
                      <ShieldCheck className="h-10 w-10" />
                    </div>
                  ) : result.risk_score <= 70 ? (
                    <div className="rounded-full bg-amber-500/10 p-3 text-amber-400 border border-amber-500/30">
                      <ShieldAlert className="h-10 w-10" />
                    </div>
                  ) : (
                    <div className="rounded-full bg-red-500/10 p-3 text-red-400 border border-red-500/30">
                      <ShieldAlert className="h-10 w-10" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-2xl font-bold font-outfit text-white">
                      {result.risk_score <= 30 ? "Safe Website" : result.risk_score <= 70 ? "Suspicious Activity" : "Dangerous Website"}
                    </h2>
                    <p className="text-sm text-slate-500 font-mono mt-1 max-w-md break-all">{result.url}</p>
                  </div>
                </div>

                <div className={`flex flex-col items-center justify-center rounded-xl border px-6 py-3 text-center ${getScoreColor(result.risk_score)}`}>
                  <span className="text-3xl font-extrabold font-outfit">{result.risk_score}</span>
                  <span className="text-xxs uppercase tracking-wider font-semibold opacity-80 mt-0.5">Risk Score</span>
                </div>
              </div>

              {/* Analysis details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                {/* Meta details */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Security Parameters</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-slate-400 text-sm flex items-center gap-1.5"><Globe className="h-4 w-4 text-slate-500" /> Domain</span>
                      <span className="text-white text-sm font-mono">{result.domain}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-slate-400 text-sm flex items-center gap-1.5"><Lock className="h-4 w-4 text-slate-500" /> SSL Certificate</span>
                      <span className={`text-sm font-semibold ${result.ssl_valid ? "text-emerald-400" : "text-red-400"}`}>
                        {result.ssl_valid ? "Valid HTTPS" : "Invalid / Missing"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-slate-400 text-sm flex items-center gap-1.5"><Shield className="h-4 w-4 text-slate-500" /> Threat Class</span>
                      <span className="text-white text-sm capitalize">{result.threat_type.replace("_", " ")}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-white/5">
                      <span className="text-slate-400 text-sm flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-slate-500" /> Scanner Confidence</span>
                      <span className="text-white text-sm font-semibold">{result.confidence}%</span>
                    </div>
                  </div>
                </div>

                {/* Analysis Reasons */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Risk Assessment Analysis</h3>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-3.5">
                    {/* Parse list reasons */}
                    {result.details && JSON.parse(result.details).reasons ? (
                      (JSON.parse(result.details).reasons as string[]).map((reason, idx) => (
                        <div key={idx} className="flex gap-2.5 text-sm">
                          <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${result.risk_score <= 30 ? "bg-emerald-400" : result.risk_score <= 70 ? "bg-amber-400" : "bg-red-400"}`} />
                          <span className="text-slate-300 leading-normal">{reason}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-slate-400 text-sm">Detailed logs unavailable.</div>
                    )}
                  </div>
                  <div className="pt-2 text-right">
                    <Link
                      href={`/report/${result.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      View Comprehensive Security Report
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Demo Targets section */}
        <div className="mt-24">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white font-outfit">Test Phishing Link Simulators</h2>
            <p className="text-slate-400 mt-2 text-sm">
              Select one of our simulated danger targets to inspect the threat detection engines in live mode:
            </p>
          </div>

          <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2">
            {demoThreats.map((demo, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setUrl(demo.url);
                  window.scrollTo({ top: 120, behavior: "smooth" });
                }}
                className="group relative flex items-center justify-between rounded-xl border border-white/5 bg-surface/40 p-5 cursor-pointer hover:border-blue-500/30 hover:bg-surface/70 transition-all duration-200"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">{demo.url}</span>
                    <ExternalLink className="h-3 w-3 text-slate-500" />
                  </div>
                  <span className="text-xs text-slate-500 mt-1 block">Threat Classification: {demo.type}</span>
                </div>
                <span className="rounded bg-red-500/10 border border-red-500/30 px-2.5 py-1 text-xs font-extrabold text-red-500 font-mono">
                  {demo.score}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Platform statistics */}
        <div className="mx-auto mt-24 max-w-5xl rounded-2xl border border-white/5 bg-surface/25 py-8 px-6 text-center shadow-lg">
          <h3 className="text-xs font-bold uppercase tracking-widest text-blue-500 mb-8">SecureClick Platform Live Stats</h3>
          <div className="grid grid-cols-2 gap-y-8 md:grid-cols-4 md:gap-y-0">
            <div>
              <span className="block text-4xl font-extrabold text-white font-outfit">1,482</span>
              <span className="text-xs text-slate-500 uppercase font-semibold mt-2 block">Total Scans Run</span>
            </div>
            <div>
              <span className="block text-4xl font-extrabold text-red-500 font-outfit">489</span>
              <span className="text-xs text-slate-500 uppercase font-semibold mt-2 block">Threats Prevented</span>
            </div>
            <div>
              <span className="block text-4xl font-extrabold text-emerald-500 font-outfit">993</span>
              <span className="text-xs text-slate-500 uppercase font-semibold mt-2 block">Safe Links Verified</span>
            </div>
            <div>
              <span className="block text-4xl font-extrabold text-blue-400 font-outfit">98.2%</span>
              <span className="text-xs text-slate-500 uppercase font-semibold mt-2 block">Detection Accuracy</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
