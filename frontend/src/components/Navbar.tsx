"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Shield, LayoutDashboard, Flag, User, LogOut, Lock, Terminal } from "lucide-react";
import { api, getAuthToken, getUserRole } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState("guest");
  const router = useRouter();

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      setIsLoggedIn(true);
      setRole(getUserRole());
    }
  }, []);

  const handleLogout = async () => {
    await api.logout();
    setIsLoggedIn(false);
    setRole("guest");
    router.push("/");
    window.location.reload();
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="rounded-lg bg-blue-600/15 p-2 text-blue-500 border border-blue-500/30 group-hover:scale-105 transition-transform duration-300">
                <Shield className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-blue-500 bg-clip-text text-transparent tracking-tight">
                SecureClick
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:block">
            <div className="flex items-center space-x-6">
              <Link
                href="/"
                className="text-sm text-slate-400 hover:text-white transition-colors duration-200"
              >
                URL Scanner
              </Link>
              
              {isLoggedIn && (
                <>
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors duration-200"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  
                  <Link
                    href="/dashboard/reports"
                    className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors duration-200"
                  >
                    <Flag className="h-4 w-4" />
                    My Reports
                  </Link>
                </>
              )}

              {isLoggedIn && role === "admin" && (
                <Link
                  href="/dashboard/admin"
                  className="flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition-all duration-200"
                >
                  <Terminal className="h-3 w-3" />
                  Admin Panel
                </Link>
              )}
            </div>
          </div>

          {/* Auth Actions */}
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors duration-200"
                >
                  <User className="h-4 w-4" />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition-all duration-200 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 hover:shadow-blue-500/35 transition-all duration-200"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
