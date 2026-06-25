"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { ShieldAlert, ShieldCheck, FileText, AlertTriangle, Loader2, Sparkles, CheckCircle2, History, Send, HelpCircle } from "lucide-react";
import { api, ScanResult, UserInfo, UserReport } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [profile, setProfile] = useState<UserInfo | null>(null);
  const [scans, setScans] = useState<ScanResult[]>([]);
  const [reports, setReports] = useState<UserReport[]>([]);
  
  // Reporting Form state
  const [reportUrl, setReportUrl] = useState("");
  const [reportReason, setReportReason] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);
  const [reportError, setReportError] = useState("");
  
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      try {
        const userProfile = await api.getProfile();
        setProfile(userProfile);
        
        const historyData = await api.getHistory();
        setScans(historyData);
        
        const reportsData = await api.getUserReports();
        setReports(reportsData);
      } catch (err) {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportUrl || !reportReason) return;
    
    setReporting(true);
    setReportError("");
    setReportSuccess(false);
    
    try {
      const newReport = await api.submitReport(reportUrl, reportReason);
      setReports(prev => [newReport, ...prev]);
      setReportUrl("");
      setReportReason("");
      setReportSuccess(true);
    } catch (err: any) {
      setReportError(err.message || "Failed to submit report");
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  // Aggregate stats
  const totalScans = scans.length;
  const safeScans = scans.filter(s => s.status === "safe").length;
  const suspiciousScans = scans.filter(s => s.status === "suspicious").length;
  const dangerousScans = scans.filter(s => s.status === "dangerous").length;

  return (
    <div className="relative min-h-screen bg-background flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 w-full space-y-10">
        {/* Welcome header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-white font-outfit">Welcome, {profile?.name}</h1>
            <p className="text-sm text-slate-400 mt-1">Here is your security status summary and history</p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition-colors"
          >
            Run New Scan
          </Link>
        </div>

        {/* Counter cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-panel rounded-xl p-5 border border-white/5 space-y-2">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Total Scans Run</span>
            <span className="text-3xl font-extrabold text-white font-outfit block">{totalScans}</span>
          </div>
          <div className="glass-panel rounded-xl p-5 border border-emerald-500/10 space-y-2">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Safe URLs</span>
            <span className="text-3xl font-extrabold text-emerald-500 font-outfit block">{safeScans}</span>
          </div>
          <div className="glass-panel rounded-xl p-5 border border-amber-500/10 space-y-2">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Suspicious Links</span>
            <span className="text-3xl font-extrabold text-amber-500 font-outfit block">{suspiciousScans}</span>
          </div>
          <div className="glass-panel rounded-xl p-5 border border-red-500/10 space-y-2">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Dangerous Threats</span>
            <span className="text-3xl font-extrabold text-red-500 font-outfit block">{dangerousScans}</span>
          </div>
        </div>

        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* History */}
          <div className="lg:col-span-2 glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
              <History className="h-5 w-5 text-blue-500" />
              Scan History
            </h3>
            
            {scans.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                No URLs scanned yet. Start scanning from the home screen!
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                {scans.map(scan => (
                  <div
                    key={scan.id}
                    className="flex justify-between items-center border border-white/5 bg-white/2 p-4 rounded-xl hover:border-white/10 transition-colors"
                  >
                    <div className="space-y-1 min-w-0 pr-4">
                      <p className="text-sm font-semibold text-white truncate max-w-xs sm:max-w-md">{scan.url}</p>
                      <span className="text-xxs text-slate-500 font-mono">
                        {new Date(scan.scan_date).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-0.5 rounded text-xxs font-extrabold uppercase border ${
                        scan.status === "safe" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                        scan.status === "suspicious" ? "bg-amber-500/10 border-amber-500/20 text-amber-400" :
                        "bg-red-500/10 border-red-500/20 text-red-400"
                      }`}>
                        {scan.status}
                      </span>
                      <Link
                        href={`/report/${scan.id}`}
                        className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* User Reporting Panel */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              Report Malicious Site
            </h3>
            
            {reportSuccess && (
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs font-semibold text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>Threat report submitted for review</span>
              </div>
            )}

            {reportError && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-xs font-semibold text-red-400 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                <span>{reportError}</span>
              </div>
            )}

            <form onSubmit={handleReport} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Scam URL</label>
                <input
                  type="text"
                  required
                  placeholder="https://scam-site.com/sale"
                  value={reportUrl}
                  onChange={e => setReportUrl(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-surface/50 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Reason / Description</label>
                <textarea
                  required
                  rows={4}
                  placeholder="This website claims to give away free items but prompts you to login using WhatsApp/Instagram password..."
                  value={reportReason}
                  onChange={e => setReportReason(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-surface/50 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={reporting}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white shadow-lg hover:shadow-red-500/10 cursor-pointer disabled:opacity-50"
              >
                {reporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Submit Report
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
      
      <div className="h-10" />
    </div>
  );
}
