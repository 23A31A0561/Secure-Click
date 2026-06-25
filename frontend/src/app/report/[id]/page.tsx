"use client";

import React, { use, useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Shield, ShieldAlert, ShieldCheck, Globe, Lock, ShieldAlert as ThreatIcon, Sparkles, Loader2, ArrowLeft, Calendar, FileText, AlertTriangle } from "lucide-react";
import { api, ScanResult } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    async function loadReport() {
      try {
        const data = await api.getScanDetails(id);
        setScan(data);
      } catch (err: any) {
        setError(err.message || "Failed to load security report");
      } finally {
        setLoading(false);
      }
    }
    loadReport();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-between">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Error Loading Report</h2>
          <p className="text-slate-400 text-sm mb-6">{error || "Scan record could not be found."}</p>
          <Link href="/" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-semibold text-white">
            Return to Scanner
          </Link>
        </div>
      </div>
    );
  }

  // Parse scan details JSON string
  let scanDetails: any = {};
  try {
    if (scan.details) {
      scanDetails = JSON.parse(scan.details);
    }
  } catch (e) {}

  const whois = scanDetails.whois || {};
  const ssl = scanDetails.ssl || {};
  const brand = scanDetails.brand || {};
  const threats = scanDetails.threats || {};
  const reasons = scanDetails.reasons || [scan.status === "safe" ? "This website is well established with a valid SSL certificate and has no threat database matches." : "Suspicious activity flagged."];

  const getRiskScoreColor = (score: number) => {
    if (score <= 30) return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
    if (score <= 70) return "text-amber-500 bg-amber-500/10 border-amber-500/20";
    return "text-red-500 bg-red-500/10 border-red-500/20";
  };

  const getThreatBadge = (status: string) => {
    if (status === "safe") return "bg-emerald-500/10 border-emerald-500/30 text-emerald-400";
    if (status === "suspicious") return "bg-amber-500/10 border-amber-500/30 text-amber-400";
    return "bg-red-500/10 border-red-500/30 text-red-400";
  };

  return (
    <div className="relative min-h-screen bg-background flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 w-full space-y-8">
        {/* Back navigation */}
        <div>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to previous page
          </button>
        </div>

        {/* Title / Summary Block */}
        <div className="glass-panel rounded-2xl border border-white/10 p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-blue-500 via-sky-400 to-indigo-500" />
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className={`px-3 py-1 rounded-full border text-xs font-extrabold uppercase tracking-wide ${getThreatBadge(scan.status)}`}>
                  {scan.status}
                </span>
                <span className="text-slate-500 text-xs font-mono">
                  Scan ID: {scan.id}
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-white font-outfit tracking-tight">Security Audit Report</h1>
              <p className="text-sm font-mono text-slate-400 break-all bg-white/2 p-3 rounded-lg border border-white/5 max-w-3xl">
                {scan.url}
              </p>
            </div>

            {/* Big Risk Ring */}
            <div className="flex items-center gap-4 border border-white/5 bg-white/2 p-6 rounded-2xl">
              <div className={`flex flex-col items-center justify-center rounded-xl border px-6 py-4 text-center ${getRiskScoreColor(scan.risk_score)}`}>
                <span className="text-4xl font-extrabold font-outfit">{scan.risk_score}</span>
                <span className="text-xxs uppercase tracking-wider font-extrabold opacity-80 mt-1">Risk Index</span>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Threat Class</p>
                <p className="text-sm font-bold text-white capitalize">{scan.threat_type.replace("_", " ")}</p>
                <p className="text-xxs text-slate-500 mt-1">Confidence: {scan.confidence}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Detection Reasons */}
        <div className="glass-panel rounded-2xl border border-white/10 p-8 space-y-6">
          <h3 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-500" />
            Detection Summary & Flag Reasons
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reasons.map((reason, idx) => (
              <div key={idx} className="flex gap-3 bg-white/2 border border-white/5 rounded-xl p-4 text-sm items-start">
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${scan.risk_score <= 30 ? "bg-emerald-400" : scan.risk_score <= 70 ? "bg-amber-400" : "bg-red-400"}`} />
                <span className="text-slate-300 leading-normal">{reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Domain reputation */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-base font-bold text-white font-outfit flex items-center gap-2 border-b border-white/5 pb-4">
              <Globe className="h-5 w-5 text-indigo-500" />
              Domain Intelligence
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-white/5 bg-white/2 p-3 rounded-lg">
                  <span className="text-xxs text-slate-500 uppercase tracking-wider block">Domain Body</span>
                  <span className="text-sm font-semibold text-white mt-1 block font-mono">{scan.domain}</span>
                </div>
                <div className="border border-white/5 bg-white/2 p-3 rounded-lg">
                  <span className="text-xxs text-slate-500 uppercase tracking-wider block">Domain Age</span>
                  <span className="text-sm font-semibold text-white mt-1 block">
                    {whois.age_days !== undefined ? (
                      whois.age_days < 7 ? (
                        <span className="text-red-400 font-bold">{whois.age_days} days (CRITICAL)</span>
                      ) : whois.age_days < 30 ? (
                        <span className="text-amber-400 font-semibold">{whois.age_days} days (NEW)</span>
                      ) : (
                        <span className="text-emerald-400">{whois.age_days} days (Established)</span>
                      )
                    ) : "N/A"}
                  </span>
                </div>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Registrar:</span>
                  <span className="text-white">{whois.registrar || "Unknown"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Hosting Provider:</span>
                  <span className="text-white">{whois.hosting_provider || "Unknown"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Country Location:</span>
                  <span className="text-white">{whois.country || "Unknown"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Registration Date:</span>
                  <span className="text-white">
                    {whois.creation_date ? new Date(whois.creation_date).toLocaleDateString() : "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* SSL analyzer */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-base font-bold text-white font-outfit flex items-center gap-2 border-b border-white/5 pb-4">
              <Lock className="h-5 w-5 text-emerald-500" />
              SSL Security Analyzer
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-white/5 bg-white/2 p-3 rounded-lg">
                  <span className="text-xxs text-slate-500 uppercase tracking-wider block">HTTPS Status</span>
                  <span className={`text-sm font-semibold mt-1 block ${scan.ssl_valid ? "text-emerald-400" : "text-red-400"}`}>
                    {scan.ssl_valid ? "Secure Connection" : "Insecure Connection"}
                  </span>
                </div>
                <div className="border border-white/5 bg-white/2 p-3 rounded-lg">
                  <span className="text-xxs text-slate-500 uppercase tracking-wider block">Certificate Type</span>
                  <span className="text-sm font-semibold text-white mt-1 block">
                    {ssl.issuer ? (ssl.issuer.includes("Self-Signed") ? "Self-Signed" : "Standard Domain Validated") : "None"}
                  </span>
                </div>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Issuer Authority:</span>
                  <span className="text-white">{ssl.issuer || "None"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Validity Status:</span>
                  <span className={scan.ssl_valid ? "text-emerald-400" : "text-red-400"}>
                    {scan.ssl_valid ? "Active (Valid)" : "Inactive / Expired / Invalid"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/5">
                  <span className="text-slate-400">Expiration Date:</span>
                  <span className="text-white">
                    {ssl.expiration_date ? new Date(ssl.expiration_date).toLocaleDateString() : "N/A"}
                  </span>
                </div>
                {ssl.error && (
                  <div className="rounded bg-red-500/10 border border-red-500/25 p-3 text-red-400 mt-2 font-sans">
                    <span className="font-bold">SSL Error Flag:</span> {ssl.error}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Brand Impersonation details */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-base font-bold text-white font-outfit flex items-center gap-2 border-b border-white/5 pb-4">
              <Sparkles className="h-5 w-5 text-blue-500" />
              Brand Impersonation Detection
            </h3>
            <div className="space-y-5">
              <div className="border border-white/5 bg-white/2 p-5 rounded-xl text-center space-y-2">
                {brand.detected ? (
                  <>
                    <p className="text-sm text-slate-300">
                      Warning: Fuzzy similarity algorithms detected high brand impersonation.
                    </p>
                    <div className="pt-2">
                      <span className="text-xs text-slate-500 block">Target Brand Match</span>
                      <span className="text-xl font-bold text-red-500 block font-outfit mt-1">{brand.brand}</span>
                    </div>
                    <div className="pt-3">
                      <span className="text-xs text-slate-500 block">Fuzzy Similarity Score</span>
                      <span className="text-3xl font-extrabold text-red-500 font-mono mt-1 block">{brand.similarity}%</span>
                    </div>
                  </>
                ) : (
                  <div className="py-4">
                    <ShieldCheck className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-white">No Brand Impersonation Detected</p>
                    <p className="text-xs text-slate-500 mt-1">This domain body does not mimic any trusted financial or social brands.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Threat Feeds analysis */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-base font-bold text-white font-outfit flex items-center gap-2 border-b border-white/5 pb-4">
              <ThreatIcon className="h-5 w-5 text-red-500" />
              Global Threat Intelligence Feeds
            </h3>
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">OpenPhish live feed database:</span>
                <span className={`font-semibold ${threats.openphish_match ? "text-red-400" : "text-emerald-400"}`}>
                  {threats.openphish_match ? "BLACKLIST MATCH" : "NO MATCH"}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">VirusTotal engines feedback:</span>
                <span className={`font-semibold ${threats.virustotal && threats.virustotal.positives > 0 ? "text-red-400" : "text-emerald-400"}`}>
                  {threats.virustotal ? `${threats.virustotal.positives} / ${threats.virustotal.total} Flagged` : "NO MATCH"}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-slate-400">URLScan malicious classification:</span>
                <span className={`font-semibold ${threats.urlscan && threats.urlscan.malicious ? "text-red-400" : "text-emerald-400"}`}>
                  {threats.urlscan ? (threats.urlscan.malicious ? `MALICIOUS (Score: ${threats.urlscan.score})` : "NO MATCH") : "NO MATCH"}
                </span>
              </div>
            </div>
          </div>

        </div>
      </main>

      <div className="h-10" />
    </div>
  );
}
