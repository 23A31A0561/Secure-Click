"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Shield, User, Lock, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { api, UserInfo } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function Profile() {
  const [profile, setProfile] = useState<UserInfo | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await api.getProfile();
        setProfile(data);
        setName(data.name);
      } catch (err) {
        router.push("/login");
      }
    }
    loadProfile();
  }, [router]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);
    
    try {
      const updated = await api.updateProfile(name, password || undefined);
      setProfile(updated);
      setPassword("");
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background flex flex-col justify-between">
      <Navbar />

      <main className="flex-1 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 w-full">
        <h1 className="text-3xl font-extrabold text-white font-outfit mb-8">Account Profile</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left summary card */}
          <div className="glass-panel rounded-2xl p-6 border border-white/10 text-center space-y-4">
            <div className="mx-auto h-16 w-16 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white font-outfit">{profile.name}</h2>
              <p className="text-xs text-slate-500 font-mono mt-1">{profile.email}</p>
            </div>
            <div className="inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-0.5 text-xs font-semibold uppercase text-blue-400 tracking-wider">
              {profile.role}
            </div>
            <p className="text-xxs text-slate-600 pt-4 border-t border-white/5">
              Member since: {new Date(profile.created_at).toLocaleDateString()}
            </p>
          </div>

          {/* Right form card */}
          <div className="md:col-span-2 glass-panel rounded-2xl p-8 border border-white/10 relative">
            <h3 className="text-lg font-bold text-white font-outfit mb-6">Update Settings</h3>
            
            {success && (
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm font-semibold text-emerald-400 flex items-center gap-2 mb-6">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Profile updated successfully</span>
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm font-semibold text-red-400 flex items-center gap-2 mb-6">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-6">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 h-5 w-5 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-white/10 bg-surface/50 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors duration-200"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">New Password (Leave blank to keep current)</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 h-5 w-5 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-white/10 bg-surface/50 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors duration-200"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex justify-center py-3 px-6 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/20 focus:outline-none transition-all duration-200 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
      
      <div className="h-10" />
    </div>
  );
}
