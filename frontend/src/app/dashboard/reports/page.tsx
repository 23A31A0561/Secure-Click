"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Flag, FileText, CheckCircle2, XCircle, Loader2, Clock, AlertTriangle } from "lucide-react";
import { api, UserReport } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function UserReports() {
  const [reports, setReports] = useState<UserReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    async function loadReports() {
      try {
        const data = await api.getUserReports();
        setReports(data);
      } catch (err) {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
      case "rejected":
        return "bg-red-500/10 border-red-500/20 text-red-400";
      default:
        return "bg-amber-500/10 border-amber-500/20 text-amber-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-400" />;
      default:
        return <Clock className="h-4 w-4 text-amber-400 animate-pulse" />;
    }
  };

  return (
    <div className="relative min-h-screen bg-background flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 w-full space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white font-outfit">My Threat Reports</h1>
          <p className="text-sm text-slate-400 mt-1">Review the status of domains you flagged and submitted for admin review</p>
        </div>

        <div className="glass-panel rounded-2xl border border-white/10 p-6 space-y-6">
          {reports.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-sm">
              <Flag className="h-12 w-12 mx-auto text-slate-600 mb-4" />
              <p>You have not submitted any threat reports yet.</p>
              <p className="text-xs text-slate-600 mt-1">Go to your Dashboard to report a suspicious website.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <th className="pb-4">Domain</th>
                    <th className="pb-4">URL</th>
                    <th className="pb-4">Reason</th>
                    <th className="pb-4">Submitted Date</th>
                    <th className="pb-4">Review Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {reports.map(report => (
                    <tr key={report.id} className="hover:bg-white/2 transition-colors">
                      <td className="py-4 font-mono font-semibold text-white">{report.domain}</td>
                      <td className="py-4 text-slate-400 max-w-xs truncate font-mono">{report.url}</td>
                      <td className="py-4 text-slate-300 max-w-xs truncate">{report.reason}</td>
                      <td className="py-4 text-slate-500 text-xs">
                        {new Date(report.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xxs font-extrabold uppercase border ${getStatusBadge(report.status)}`}>
                            {getStatusIcon(report.status)}
                            {report.status}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <div className="h-10" />
    </div>
  );
}
