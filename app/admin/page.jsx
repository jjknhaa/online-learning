"use client";
import React, { useEffect, useState } from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Loader2, ShieldAlert, Trash2, UserCheck, Users, Globe } from "lucide-react";

function AdminDashboard() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    if (isLoaded) {
      if (user?.publicMetadata?.role !== "admin") {
        router.replace("/workspace");
      } else {
        fetchSystemUsers();
      }
    }
  }, [isLoaded, user]);

  const fetchSystemUsers = async () => {
    try {
      const response = await axios.get("/api/admin/users");
      if (response.data?.success) {
        setUsersList(response.data.users);
      }
    } catch (err) {
      console.error("Failed to gather platform directory:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, currentRole) => {
    const nextRole = currentRole === "teacher" ? "student" : "teacher";
    setActionLoading(userId);
    try {
      const res = await axios.post("/api/admin/users", {
        action: "UPDATE_ROLE",
        userId,
        targetRole: nextRole,
      });
      if (res.data?.success) fetchSystemUsers();
    } catch (err) {
      alert("Error changing user privileges.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm("Are you absolutely sure you want to completely erase this user record?")) return;
    setActionLoading(userId);
    try {
      const res = await axios.post("/api/admin/users", {
        action: "DELETE_USER",
        userId,
      });
      if (res.data?.success) fetchSystemUsers();
    } catch (err) {
      alert("Error deleting user row configuration.");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-2 bg-slate-900 text-white">
        <Loader2 className="animate-spin text-indigo-400" size={36} />
        <p className="text-sm font-medium tracking-wide">Securing Portal Access Link...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8">
      {/* Admin Header Context Banner Container - Made flex-col on mobile */}
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900 border border-slate-800 p-5 sm:p-6 rounded-2xl shadow-xl mb-6 sm:mb-8 gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="p-2.5 sm:p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400 shrink-0">
            <ShieldAlert size={24} className="sm:w-[28px] sm:h-[28px]" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">System Control Matrix</h1>
            <p className="text-xs text-slate-400 mt-0.5 hidden sm:block">Global User Directory & Role Distribution Management Console.</p>
            <p className="text-[11px] text-slate-400 mt-0.5 sm:hidden">Global User Directory Console.</p>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 border-t border-slate-800 sm:border-none pt-3 sm:pt-0">
          <button 
            onClick={() => router.push("/workspace")}
            className="text-[11px] sm:text-xs bg-slate-800 hover:bg-slate-700 font-medium px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer border border-slate-700"
          >
            Workspace
          </button>
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>

      {/* Main Table Content Panel */}
      <div className="max-w-6xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 sm:p-6 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2">
          <Users size={16} className="text-slate-400" />
          <h2 className="font-semibold text-xs sm:text-sm">Active Identity Matrix Rows ({usersList.length})</h2>
        </div>
        
        {/* 📱 RESPONSIVE WRAPPER ADDED HERE: overflow-x-auto allows beautiful touch scrolling instead of breaking the box */}
        <div className="w-full overflow-x-auto selection:bg-indigo-500/30">
          <table className="w-full text-left border-collapse min-w-[600px] sm:min-w-full">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] sm:text-xs uppercase tracking-wider font-semibold bg-slate-950/40">
                {/* Hidden ID column on mobile completely */}
                <th className="py-3 sm:py-4 px-4 sm:px-6 hidden md:table-cell">ID</th>
                <th className="py-3 sm:py-4 px-4 sm:px-6">User / Identity</th>
                <th className="py-3 sm:py-4 px-4 sm:px-6">System Level Role</th>
                <th className="py-3 sm:py-4 px-4 sm:px-6 text-right">Administrative Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs sm:text-sm">
              {usersList.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/20 transition-colors">
                  {/* Hidden ID cell on mobile */}
                  <td className="py-3 sm:py-4 px-4 sm:px-6 text-xs text-slate-500 font-mono hidden md:table-cell">#{u.id}</td>
                  <td className="py-3 sm:py-4 px-4 sm:px-6">
                    <div className="font-medium text-slate-200 text-xs sm:text-sm truncate max-w-[180px] sm:max-w-none">{u.name}</div>
                    <div className="text-[11px] sm:text-xs text-slate-400 font-mono mt-0.5 truncate max-w-[180px] sm:max-w-none">{u.email}</div>
                  </td>
                  <td className="py-3 sm:py-4 px-4 sm:px-6">
                    <span className={`inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-[10px] sm:text-xs font-semibold uppercase tracking-wider border ${
                      u.role === 'teacher' 
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                        : u.role === 'admin'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 sm:py-4 px-4 sm:px-6 text-right">
                    <div className="flex justify-end gap-1.5 sm:gap-2">
                      <button
                        disabled={actionLoading === u.id || u.role === 'admin'}
                        onClick={() => handleRoleChange(u.id, u.role)}
                        className="inline-flex items-center gap-1 text-[11px] sm:text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium px-2.5 py-1.5 rounded-lg transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        title={u.role === 'admin' ? "Cannot modify root admin row" : "Toggle privileges"}
                      >
                        <UserCheck size={12} /> <span className="hidden sm:inline">Toggle</span>
                      </button>
                      <button
                        disabled={actionLoading === u.id || u.role === 'admin'}
                        onClick={() => handleDeleteUser(u.id)}
                        className="inline-flex items-center gap-1 text-[11px] sm:text-xs bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-medium px-2.5 py-1.5 rounded-lg transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Trash2 size={12} /> <span className="hidden sm:inline">Purge</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;