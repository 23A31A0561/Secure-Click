"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { 
  ShieldAlert, ShieldCheck, Terminal, Users, AlertOctagon, Sparkles, 
  Trash2, Check, X, Loader2, Plus, Globe, BarChart2, CheckCircle2 
} from "lucide-react";
import { api, UserInfo, ThreatInfo, UserReport, TrustedBrand, AnalyticsData } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [threats, setThreats] = useState<ThreatInfo[]>([]);
  const [reports, setReports] = useState<UserReport[]>([]);
  const [brands, setBrands] = useState<TrustedBrand[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  // Input states
  const [newThreatDomain, setNewThreatDomain] = useState("");
  const [newThreatType, setNewThreatType] = useState("phishing");
  const [newThreatSeverity, setNewThreatSeverity] = useState("critical");
  
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandDomains, setNewBrandDomains] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function loadAdminData() {
      try {
        const adminProfile = await api.getProfile();
        if (adminProfile.role !== "admin") {
          router.push("/dashboard");
          return;
        }
        
        const [usersData, threatsData, reportsData, brandsData, statsData] = await Promise.all([
          api.adminGetUsers(),
          api.adminGetThreats(),
          api.adminGetReports(),
          api.adminGetBrands(),
          api.adminGetAnalytics()
        ]);
        
        setUsers(usersData);
        setThreats(threatsData);
        setReports(reportsData);
        setBrands(brandsData);
        setAnalytics(statsData);
      } catch (err) {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }
    loadAdminData();
  }, [router]);

  const handleAddThreat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThreatDomain) return;
    setError("");
    setSuccess("");
    setActionLoading(true);
    try {
      const added = await api.adminAddThreat(newThreatDomain, newThreatType, newThreatSeverity);
      setThreats(prev => [added, ...prev]);
      setNewThreatDomain("");
      setSuccess(`Blacklisted domain ${newThreatDomain} successfully.`);
      // reload analytics
      const statsData = await api.adminGetAnalytics();
      setAnalytics(statsData);
    } catch (err: any) {
      setError(err.message || "Failed to blacklist domain");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteThreat = async (threatId: string, domain: string) => {
    if (!confirm(`Are you sure you want to remove ${domain} from the blacklist?`)) return;
    setError("");
    setSuccess("");
    try {
      await api.adminDeleteThreat(threatId);
      setThreats(prev => prev.filter(t => t.id !== threatId));
      setSuccess(`Removed domain ${domain} from blacklist.`);
      const statsData = await api.adminGetAnalytics();
      setAnalytics(statsData);
    } catch (err: any) {
      setError(err.message || "Failed to delete threat");
    }
  };

  const handleReviewReport = async (reportId: string, action: "approve" | "reject") => {
    try {
      const updated = await api.adminReviewReport(reportId, action);
      setReports(prev => prev.map(r => r.id === reportId ? updated : r));
      if (action === "approve") {
        setSuccess("Report approved. Domain added to the threat blacklist.");
        // reload threats and analytics
        const threatsData = await api.adminGetThreats();
        setThreats(threatsData);
      } else {
        setSuccess("Report rejected.");
      }
      const statsData = await api.adminGetAnalytics();
      setAnalytics(statsData);
    } catch (err: any) {
      setError(err.message || "Failed to review report");
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName || !newBrandDomains) return;
    setError("");
    setSuccess("");
    setActionLoading(true);
    try {
      const doms = newBrandDomains.split(",").map(d => d.trim()).filter(Boolean);
      const added = await api.adminAddBrand(newBrandName, doms);
      setBrands(prev => [...prev, added]);
      setNewBrandName("");
      setNewBrandDomains("");
      setSuccess(`Added brand ${newBrandName} protection rules.`);
    } catch (err: any) {
      setError(err.message || "Failed to register brand");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteBrand = async (brandId: string, brandName: string) => {
    if (!confirm(`Are you sure you want to delete brand protection for ${brandName}?`)) return;
    setError("");
    setSuccess("");
    try {
      await api.adminDeleteBrand(brandId);
      setBrands(prev => prev.filter(b => b.id !== brandId));
      setSuccess(`Deleted brand rules for ${brandName}.`);
    } catch (err: any) {
      setError(err.message || "Failed to delete brand");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 w-full space-y-10">
        
        {/* Title */}
        <div className="flex justify-between items-center pb-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-500/15 p-2.5 text-red-500 border border-red-500/30">
              <Terminal className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white font-outfit">Security Operations Center</h1>
              <p className="text-sm text-slate-400 mt-1">Platform Admin Management & Threat Intelligence Audit Console</p>
            </div>
          </div>
        </div>

        {/* Global Notifications */}
        {success && (
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm font-semibold text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>{success}</span>
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm font-semibold text-red-400 flex items-center gap-2">
            <AlertOctagon className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-panel rounded-xl p-5 border border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Total Users</span>
              <span className="text-3xl font-extrabold text-white font-outfit block">{analytics?.total_users}</span>
            </div>
            <Users className="h-8 w-8 text-blue-500 opacity-60" />
          </div>
          <div className="glass-panel rounded-xl p-5 border border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Threat Blacklist</span>
              <span className="text-3xl font-extrabold text-red-500 font-outfit block">{analytics?.total_threats}</span>
            </div>
            <ShieldAlert className="h-8 w-8 text-red-500 opacity-60" />
          </div>
          <div className="glass-panel rounded-xl p-5 border border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Targeted Brands</span>
              <span className="text-3xl font-extrabold text-indigo-400 font-outfit block">{brands.length}</span>
            </div>
            <Globe className="h-8 w-8 text-indigo-400 opacity-60" />
          </div>
          <div className="glass-panel rounded-xl p-5 border border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Review Queue</span>
              <span className="text-3xl font-extrabold text-amber-500 font-outfit block">
                {reports.filter(r => r.status === "pending").length}
              </span>
            </div>
            <AlertOctagon className="h-8 w-8 text-amber-500 opacity-60" />
          </div>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Custom CSS Chart for Daily Scans */}
          <div className="lg:col-span-2 glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-base font-bold text-white font-outfit flex items-center gap-2">
              <BarChart2 className="h-5 w-5 text-blue-500" />
              Daily Scan Activity (7 Days)
            </h3>
            
            <div className="h-64 flex items-end justify-between gap-4 pt-6 px-4 border-b border-white/10">
              {analytics?.daily_scans.map((d, idx) => {
                // calculate percentage height
                const maxCount = Math.max(...analytics.daily_scans.map(s => s.count), 1);
                const heightPercent = `${Math.max((d.count / maxCount) * 80, 8)}%`;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                    <span className="text-xxs font-semibold text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      {d.count}
                    </span>
                    <div 
                      className="w-full bg-gradient-to-t from-blue-600 to-sky-400 rounded-t-md hover:from-blue-500 hover:to-sky-300 transition-all duration-300 glow-primary"
                      style={{ height: heightPercent }}
                    />
                    <span className="text-xxs text-slate-500 mt-2 font-mono whitespace-nowrap">
                      {d.date.substring(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Threat Categories & Impersonation stats */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-base font-bold text-white font-outfit">Threat Index Statistics</h3>
            
            <div className="space-y-4">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Threat Categories</span>
              <div className="space-y-2.5">
                {analytics?.threat_categories.map((c, i) => (
                  <div key={i} className="flex justify-between items-center py-2 px-3 bg-white/2 rounded-lg border border-white/5">
                    <span className="text-xs text-slate-300 capitalize">{c.category.replace("_", " ")}</span>
                    <span className="rounded bg-red-500/10 px-2 py-0.5 text-xxs font-extrabold text-red-400 border border-red-500/20">{c.count} scans</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Management Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* User reports review queue */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-lg font-bold text-white font-outfit">User Flag Submissions Review Queue</h3>
            
            {reports.filter(r => r.status === "pending").length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                No pending user reports. Excellent job!
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {reports.filter(r => r.status === "pending").map(report => (
                  <div key={report.id} className="border border-white/5 bg-white/2 p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-sm font-semibold text-white block font-mono">{report.domain}</span>
                        <span className="text-xxs text-slate-500 font-mono max-w-xs truncate block mt-0.5">{report.url}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleReviewReport(report.id, "approve")}
                          className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 cursor-pointer"
                          title="Approve report & blacklist"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleReviewReport(report.id, "reject")}
                          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 cursor-pointer"
                          title="Reject report"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 bg-surface/50 p-3 rounded-lg border border-white/5 leading-relaxed">
                      <span className="font-bold text-slate-400 block mb-1">User Reported Reason:</span>
                      {report.reason}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Blacklist Manager */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
            <h3 className="text-lg font-bold text-white font-outfit">Manual Threat Blacklist Add</h3>
            
            <form onSubmit={handleAddThreat} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Malicious Domain</label>
                <input
                  type="text"
                  required
                  placeholder="scam-domain-to-blacklist.net"
                  value={newThreatDomain}
                  onChange={e => setNewThreatDomain(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-surface/50 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Threat Type</label>
                <select
                  value={newThreatType}
                  onChange={e => setNewThreatType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-surface/50 text-xs text-white focus:outline-none focus:border-blue-500/50"
                >
                  <option value="phishing">Phishing</option>
                  <option value="scam">Scam Website</option>
                  <option value="malware">Malware</option>
                  <option value="suspicious">Suspicious</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Severity</label>
                <select
                  value={newThreatSeverity}
                  onChange={e => setNewThreatSeverity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-surface/50 text-xs text-white focus:outline-none focus:border-blue-500/50"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full flex justify-center items-center gap-1.5 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white shadow-lg cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4" /> Add Blacklist Threat</>}
                </button>
              </div>
            </form>

            {/* Blacklisted domains list */}
            <div className="pt-4 border-t border-white/5 space-y-3">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Active Threat Blacklist Entries</span>
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
                {threats.map(threat => (
                  <div key={threat.id} className="flex justify-between items-center py-2 px-3 bg-white/2 rounded-lg border border-white/5 text-xs">
                    <div>
                      <span className="font-semibold text-white font-mono">{threat.domain}</span>
                      <span className="text-xxs text-slate-500 ml-2 capitalize">({threat.threat_type} - {threat.severity})</span>
                    </div>
                    <button
                      onClick={() => handleDeleteThreat(threat.id, threat.domain)}
                      className="p-1 rounded hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Brand impersonation rules */}
        <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
          <h3 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-500" />
            Trusted Brand Protection Rules
          </h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="space-y-4">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Add Protected Brand</span>
              <form onSubmit={handleAddBrand} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Brand Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Flipkart"
                    value={newBrandName}
                    onChange={e => setNewBrandName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-surface/50 text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Legitimate Domains (Comma-separated)</label>
                  <input
                    type="text"
                    required
                    placeholder="flipkart.com, flipkart.in"
                    value={newBrandDomains}
                    onChange={e => setNewBrandDomains(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-white/10 bg-surface/50 text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full flex justify-center items-center gap-1.5 py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Register Protected Brand
                </button>
              </form>
            </div>

            {/* List */}
            <div className="lg:col-span-2 space-y-4">
              <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">Protected Brand Rules</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2">
                {brands.map(brand => (
                  <div key={brand.id} className="border border-white/5 bg-white/2 p-4 rounded-xl flex justify-between items-start">
                    <div>
                      <span className="text-sm font-bold text-white block">{brand.brand_name}</span>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {brand.official_domains.map((d, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-xxs font-semibold text-blue-400 font-mono">
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteBrand(brand.id, brand.brand_name)}
                      className="p-1 rounded hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </main>
      
      <div className="h-10" />
    </div>
  );
}
