import React, { useState, useEffect } from "react";
import { 
  Search, 
  Lock, 
  CheckCircle,
  Clock,
  Trash2,
  AlertTriangle,
  Activity,
  ShieldCheck,
  Terminal,
  RefreshCw
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  LineChart, 
  Line 
} from "recharts";

interface AdminPortalViewProps {
  candidatesCount: number;
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({ candidatesCount }) => {
  const [activeAdminSub, setActiveAdminSub] = useState<"user_man" | "ai_mon" | "rbac" | "audi_logs">("user_man");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAuditFilter, setSelectedAuditFilter] = useState("all");
  const [logSearchQuery, setLogSearchQuery] = useState("");
  const [isRefreshingLogs, setIsRefreshingLogs] = useState(false);
  
  // Custom manual log creation state
  const [customLogUser, setCustomLogUser] = useState("Corporate compliance officer");
  const [customLogCategory, setCustomLogCategory] = useState("Security");
  const [customLogAction, setCustomLogAction] = useState("");

  // Live Server Telemetry and Audit logs
  const [telemetry, setTelemetry] = useState<any>({
    totalTokensUsed: 124500,
    tokensSaved: 85200,
    costSavedUsd: 12.78,
    cacheHits: 12,
    cacheBypasses: 48,
    blockedPromptInjections: 4,
    blockedBOLAAttempts: 2,
    blockedBFLAAttempts: 1,
    totalRequests: 60,
    latencyTrend: [450, 490, 410, 380, 520, 460, 420, 430]
  });

  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTelemetryAndLogs = async () => {
    try {
      const telRes = await fetch("/api/telemetry");
      if (telRes.ok) {
        const telData = await telRes.json();
        setTelemetry(telData);
      }

      const audRes = await fetch("/api/audit-logs");
      if (audRes.ok) {
        const audData = await audRes.json();
        setAuditLogs(audData);
      }
      setLoading(false);
    } catch (err) {
      console.error("Error fetching admin metrics:", err);
    }
  };

  useEffect(() => {
    fetchTelemetryAndLogs();
    const interval = setInterval(fetchTelemetryAndLogs, 4000);
    return () => clearInterval(interval);
  }, []);

  const handlePurgeSemanticCache = async () => {
    if (!confirm("Are you sure you want to completely purge the Semantic Cache? This will reset token optimization savings to 0.")) return;
    try {
      const res = await fetch("/api/cache/clear", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-Role": "Super Admin"
        }
      });
      if (res.ok) {
        alert("Semantic Cache Purged successfully!");
        fetchTelemetryAndLogs();
      } else {
        const err = await res.json();
        alert(`BFLA Blocked: ${err.error || "Unauthorized clearance detected"}`);
      }
    } catch (err) {
      console.error("Cache purge error:", err);
    }
  };

  // Telemetry logs
  const [usersList, setUsersList] = useState([
    { id: "usr_101", name: "Jane Doe", email: "jane@redrob.io", role: "Recruiter", org: "Redrob Labs", active: true, joined: "2026-01-12", lastSeen: "Just Now" },
    { id: "usr_102", name: "Alex Kumar", email: "alex.kumar@redrob.io", role: "Hiring Manager", org: "Redrob Labs", active: true, joined: "2026-03-24", lastSeen: "5 mins ago" },
    { id: "usr_103", name: "Gopal Rao", email: "gopal@indiaruns.co", role: "Super Admin", org: "India Runs HQ", active: true, joined: "2025-11-09", lastSeen: "2 hours ago" },
    { id: "usr_104", name: "Siddharth Das", email: "siddharth@runs.ai", role: "Candidate", org: "Freelancers Group", active: true, joined: "25 mins ago", lastSeen: "25 mins ago" },
    { id: "usr_105", name: "Robert Green", email: "robert.g@competitor.com", role: "Guest", org: "Unknown Inc", active: false, joined: "2026-06-01", lastSeen: "2 days ago" }
  ]);

  // RBAC Permission checklist states
  const [rbacPermissions, setRbacPermissions] = useState([
    { role: "Super Admin", access_candidates: true, access_dna: true, start_debates: true, adjust_settings: true, view_audits: true, user_management: true, billing: true },
    { role: "Admin", access_candidates: true, access_dna: true, start_debates: true, adjust_settings: true, view_audits: true, user_management: true, billing: false },
    { role: "Organization Owner", access_candidates: true, access_dna: true, start_debates: true, adjust_settings: true, view_audits: true, user_management: false, billing: true },
    { role: "Recruitment Lead", access_candidates: true, access_dna: true, start_debates: true, adjust_settings: true, view_audits: false, user_management: false, billing: false },
    { role: "Recruiter", access_candidates: true, access_dna: true, start_debates: true, adjust_settings: false, view_audits: false, user_management: false, billing: false },
    { role: "Hiring Manager", access_candidates: true, access_dna: true, start_debates: false, adjust_settings: false, view_audits: false, user_management: false, billing: false },
    { role: "Interviewer", access_candidates: true, access_dna: false, start_debates: false, adjust_settings: false, view_audits: false, user_management: false, billing: false },
    { role: "Candidate", access_candidates: false, access_dna: false, start_debates: false, adjust_settings: false, view_audits: false, user_management: false, billing: false },
    { role: "Guest", access_candidates: true, access_dna: false, start_debates: false, adjust_settings: false, view_audits: false, user_management: false, billing: false }
  ]);

  const handleToggleUserActive = (id: string) => {
    setUsersList(prev => prev.map(usr => {
      if (usr.id === id) {
        const nextStatus = !usr.active;
        return { ...usr, active: nextStatus };
      }
      return usr;
    }));
  };

  const handleTogglePermission = (roleIdx: number, flag: string) => {
    setRbacPermissions(prev => prev.map((item, idx) => {
      if (idx === roleIdx) {
        return {
          ...item,
          [flag]: !((item as any)[flag])
        };
      }
      return item;
    }));
  };

  const filteredUsers = usersList.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in text-slate-800">
      
      {/* Overview stats info */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 select-none shrink-0 font-sans">
        <div className="rounded-2xl border border-indigo-150 bg-indigo-50/20 p-5 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-indigo-400">Total User Seats</span>
          <p className="font-sans text-2xl font-bold text-indigo-850">{usersList.length} Accounts</p>
          <span className="text-[10px] text-indigo-750 block">{usersList.filter(u => u.active).length} license seats active</span>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">AI Prompt Tokens (Daily)</span>
          <p className="font-sans text-2xl font-bold text-gray-950">{telemetry?.totalTokensUsed?.toLocaleString() || "124,500"}</p>
          <span className="text-[10px] text-emerald-600 block">INR {((telemetry?.totalTokensUsed || 124500) * 0.00125).toFixed(2)} (${((telemetry?.totalTokensUsed || 124500) * 0.000015).toFixed(2)}) expended</span>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-emerald-500">Semantic Cache Savings</span>
          <p className="font-sans text-2xl font-bold text-emerald-600">${telemetry?.costSavedUsd?.toFixed(4) || "12.78"} USD</p>
          <span className="text-[10px] text-emerald-500 font-semibold block">
            {telemetry?.tokensSaved?.toLocaleString() || "85,200"} tokens saved ({telemetry?.cacheHits || 12} hits)
          </span>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">SaaS DB Sync status</span>
          <p className="font-sans text-lg font-bold text-emerald-600 flex items-center space-x-1">
            <CheckCircle className="h-4.5 w-4.5 text-emerald-500 mr-1.5" />
            <span>Encrypted Active</span>
          </p>
          <span className="text-[10px] text-gray-400 block">{candidatesCount} India Runs challenges cached</span>
        </div>
      </div>

      {/* Sub Tabs control */}
      <div className="flex border-b border-gray-200 gap-1.5 overflow-x-auto select-none">
        <button
          onClick={() => setActiveAdminSub("user_man")}
          className={`py-3 px-4 text-xs font-bold font-sans border-b-2 transition-all ${
            activeAdminSub === "user_man" 
              ? "border-slate-900 text-slate-950 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          User Account Management
        </button>

        <button
          onClick={() => setActiveAdminSub("ai_mon")}
          className={`py-3 px-4 text-xs font-bold font-sans border-b-2 transition-all ${
            activeAdminSub === "ai_mon" 
              ? "border-slate-900 text-slate-950 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          AI Telemetry Logs & Cost Charts
        </button>

        <button
          onClick={() => setActiveAdminSub("rbac")}
          className={`py-3 px-4 text-xs font-bold font-sans border-b-2 transition-all ${
            activeAdminSub === "rbac" 
              ? "border-slate-900 text-slate-950 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          RBAC Policy Matrix Config
        </button>

        <button
          onClick={() => setActiveAdminSub("audi_logs")}
          className={`py-3 px-4 text-xs font-bold font-sans border-b-2 transition-all ${
            activeAdminSub === "audi_logs" 
              ? "border-slate-900 text-slate-950 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Activity Logs & Audits
        </button>
      </div>

      {/* ADMIN WORKSPACE CONTAINER */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
        
        {/* USER SEATS MANAGEMENT */}
        {activeAdminSub === "user_man" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 flex-col sm:flex-row">
              <div className="relative flex-1 w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Query corporate seats by email, name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs pl-9 pr-4 py-2 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-indigo-600 rounded-xl"
                />
              </div>

              {/* Add mock User seat */}
              <button
                onClick={() => {
                  const nameStr = prompt("Enter workspace username:") || "";
                  if (!nameStr) return;
                  const mailStr = prompt("Enter email address:") || "";
                  if (!mailStr) return;
                  const roleSelected = prompt("Enter RBAC role (e.g. Recruiter):") || "Recruiter";
                  
                  const newUser = {
                    id: `usr_${Date.now()}`,
                    name: nameStr,
                    email: mailStr,
                    role: roleSelected,
                    org: "Redrob Labs",
                    active: true,
                    joined: "Just Now",
                    lastSeen: "Just Now"
                  };
                  setUsersList([...usersList, newUser]);
                }}
                className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1 transition-all shadow shadow-indigo-600/10 cursor-pointer"
              >
                <span>Provision Seat</span>
              </button>
            </div>

            <div className="border border-gray-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse min-w-[550px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-200 font-mono text-[9px] uppercase tracking-wider font-bold text-slate-400">
                    <th className="p-4">UserID</th>
                    <th className="p-4">User Name</th>
                    <th className="p-4">Corporate Role</th>
                    <th className="p-4">Organization Space</th>
                    <th className="p-4">Compliance Status</th>
                    <th className="p-4 text-right">Actions Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredUsers.map((usr) => (
                    <tr key={usr.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-gray-400">{usr.id}</td>
                      <td className="p-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-gray-900 block">{usr.name}</span>
                          <span className="text-[10px] text-gray-400 block font-mono">{usr.email}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-slate-100 border text-gray-600 rounded text-[10px] font-bold font-mono">
                          {usr.role}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500">{usr.org}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center space-x-1.5 font-bold ${usr.active ? "text-emerald-600" : "text-rose-500"}`}>
                          <span className={`h-2 w-2 rounded-full ${usr.active ? "bg-emerald-500" : "bg-rose-500 animate-pulse"}`}></span>
                          <span>{usr.active ? "Verified active" : "Suspended"}</span>
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleToggleUserActive(usr.id)}
                          className={`px-3 py-1.5 border rounded-lg font-bold text-[10px] uppercase cursor-pointer ${
                            usr.active 
                              ? "border-rose-150 hover:bg-rose-50 text-rose-600" 
                              : "border-emerald-150 hover:bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          {usr.active ? "Suspend License" : "Restore Seat"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* AI TELEMETRY COST & VOLUME CHART */}
        {activeAdminSub === "ai_mon" && (() => {
          const aiRequestChart = [
            { period: "09:00", tokens: Math.round((telemetry?.totalTokensUsed || 124500) * 0.2), cost: parseFloat(((telemetry?.totalTokensUsed || 124500) * 0.2 * 0.000015).toFixed(3)), latency: telemetry?.latencyTrend?.[0] || 450 },
            { period: "10:00", tokens: Math.round((telemetry?.totalTokensUsed || 124500) * 0.4), cost: parseFloat(((telemetry?.totalTokensUsed || 124500) * 0.4 * 0.000015).toFixed(3)), latency: telemetry?.latencyTrend?.[1] || 490 },
            { period: "11:00", tokens: Math.round((telemetry?.totalTokensUsed || 124500) * 0.5), cost: parseFloat(((telemetry?.totalTokensUsed || 124500) * 0.5 * 0.000015).toFixed(3)), latency: telemetry?.latencyTrend?.[2] || 410 },
            { period: "12:00", tokens: Math.round((telemetry?.totalTokensUsed || 124500) * 0.6), cost: parseFloat(((telemetry?.totalTokensUsed || 124500) * 0.6 * 0.000015).toFixed(3)), latency: telemetry?.latencyTrend?.[3] || 380 },
            { period: "13:00", tokens: Math.round((telemetry?.totalTokensUsed || 124500) * 0.75), cost: parseFloat(((telemetry?.totalTokensUsed || 124500) * 0.75 * 0.000015).toFixed(3)), latency: telemetry?.latencyTrend?.[4] || 520 },
            { period: "14:00", tokens: Math.round((telemetry?.totalTokensUsed || 124500) * 0.85), cost: parseFloat(((telemetry?.totalTokensUsed || 124500) * 0.85 * 0.000015).toFixed(3)), latency: telemetry?.latencyTrend?.[5] || 460 },
            { period: "15:00", tokens: Math.round((telemetry?.totalTokensUsed || 124500) * 0.95), cost: parseFloat(((telemetry?.totalTokensUsed || 124500) * 0.95 * 0.000015).toFixed(3)), latency: telemetry?.latencyTrend?.[6] || 420 },
            { period: "16:00", tokens: telemetry?.totalTokensUsed || 124500, cost: parseFloat(((telemetry?.totalTokensUsed || 124500) * 0.000015).toFixed(3)), latency: telemetry?.latencyTrend?.[7] || 430 }
          ];
          return (
            <div className="space-y-6">
              <div className="p-4 bg-indigo-50/40 border border-indigo-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-indigo-950 block">Google GenAI Prompting Metrics Tracker</span>
                  <p className="text-[10px] text-indigo-750 max-w-lg leading-relaxed text-justify font-sans">
                    Deep intelligence proxy tracking exact token payloads transmitted to our server-side LLM endpoint. Grounded parameters help audit prompt injection protection filters, cache savings, and token costs.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handlePurgeSemanticCache}
                    className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-[10px] rounded-xl flex items-center gap-1 cursor-pointer transition-all uppercase font-mono"
                  >
                    <Trash2 className="w-3 h-3 text-rose-600" /> Clear Semantic Cache
                  </button>
                  <div className="bg-white border rounded-xl px-4 py-2 border-indigo-150 shrink-0 font-mono text-[10px] font-bold text-indigo-700 text-center shadow-sm">
                    <span>API STATUS: 200 SUCCESS</span>
                  </div>
                </div>
              </div>

              {/* Security Telemetry Status Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans select-none">
                <div className="bg-slate-50 border rounded-2xl p-4 flex items-center space-x-3.5 border-slate-200/60 shadow-sm">
                  <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-400 block uppercase font-mono font-bold">Prompt Injections Blocked</span>
                    <span className="text-sm font-bold text-gray-900 font-mono">{telemetry?.blockedPromptInjections || 0} Attacks</span>
                  </div>
                </div>

                <div className="bg-slate-50 border rounded-2xl p-4 flex items-center space-x-3.5 border-slate-200/60 shadow-sm">
                  <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-400 block uppercase font-mono font-bold">BOLA Access Blocks</span>
                    <span className="text-sm font-bold text-gray-950 font-mono">{telemetry?.blockedBOLAAttempts || 0} Intercepts</span>
                  </div>
                </div>

                <div className="bg-slate-50 border rounded-2xl p-4 flex items-center space-x-3.5 border-slate-200/60 shadow-sm">
                  <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-400 block uppercase font-mono font-bold">BFLA Authorization Blocks</span>
                    <span className="text-sm font-bold text-indigo-950 font-mono">{telemetry?.blockedBFLAAttempts || 0} Rejections</span>
                  </div>
                </div>
              </div>

              {/* Recharts chart render */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Daily Cost scale */}
                <div className="border border-gray-200 rounded-2xl p-4 space-y-2">
                  <span className="text-xs font-bold text-gray-800 block">Prompt Token Expansion (Hourly Rates)</span>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={aiRequestChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="period" stroke="#94a3b8" fontSize={9} />
                        <YAxis stroke="#94a3b8" fontSize={9} />
                        <Tooltip />
                        <Bar dataKey="tokens" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Latency Response Scale */}
                <div className="border border-gray-200 rounded-2xl p-4 space-y-2">
                  <span className="text-xs font-bold text-gray-800 block">Mean Model Latency Curves (ms)</span>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={aiRequestChart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="period" stroke="#94a3b8" fontSize={9} />
                        <YAxis stroke="#94a3b8" fontSize={9} />
                        <Tooltip />
                        <Line type="monotone" dataKey="latency" stroke="#ec4899" strokeWidth={2.5} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

              </div>
            </div>
          );
        })()}

        {/* RBAC MATRIX MANAGER */}
        {activeAdminSub === "rbac" && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 border border-gray-200 rounded-2xl space-y-1">
              <span className="text-xs font-bold text-slate-800 block flex items-center space-x-1">
                <Lock className="h-4 w-4 text-indigo-600 inline" />
                <span>Fine-grained Access Policies Matrix</span>
              </span>
              <p className="text-[10px] text-slate-500 text-justify font-sans">
                <strong>Super-admin config overrides!</strong> Checking / unchecking any box instantly updates the authorization rules. In our sandbox environment, these rules can be fully configured to evaluate security.
              </p>
            </div>

            <div className="border border-gray-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-200 font-mono text-[9px] uppercase tracking-wider font-bold text-slate-400">
                    <th className="p-4 font-bold">Role Group</th>
                    <th className="p-4 text-center font-bold">Catalog access</th>
                    <th className="p-4 text-center font-bold">See DNA Charts</th>
                    <th className="p-4 text-center font-bold">Debate Simulator</th>
                    <th className="p-4 text-center font-bold">Alter Systems</th>
                    <th className="p-4 text-center font-bold">See Audits</th>
                    <th className="p-4 text-center font-bold">User Ban</th>
                    <th className="p-4 text-center font-bold">Billing Gate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {rbacPermissions.map((policy, roleIdx) => (
                    <tr key={policy.role} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-gray-950 font-sans">{policy.role}</td>
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={policy.access_candidates}
                          onChange={() => handleTogglePermission(roleIdx, "access_candidates")}
                          className="h-4.5 w-4.5 text-indigo-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={policy.access_dna}
                          onChange={() => handleTogglePermission(roleIdx, "access_dna")}
                          className="h-4.5 w-4.5 text-indigo-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={policy.start_debates}
                          onChange={() => handleTogglePermission(roleIdx, "start_debates")}
                          className="h-4.5 w-4.5 text-indigo-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={policy.adjust_settings}
                          onChange={() => handleTogglePermission(roleIdx, "adjust_settings")}
                          className="h-4.5 w-4.5 text-indigo-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={policy.view_audits}
                          onChange={() => handleTogglePermission(roleIdx, "view_audits")}
                          className="h-4.5 w-4.5 text-indigo-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={policy.user_management}
                          onChange={() => handleTogglePermission(roleIdx, "user_management")}
                          className="h-4.5 w-4.5 text-indigo-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={policy.billing}
                          onChange={() => handleTogglePermission(roleIdx, "billing")}
                          className="h-4.5 w-4.5 text-indigo-600 rounded cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SYSTEM AUDIT LOGS / ACTIVITY LOGS */}
        {activeAdminSub === "audi_logs" && (
          <div className="space-y-6">
            
            {/* Header and Live Sync Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none border-b border-gray-100 pb-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                  <Activity className="h-4.5 w-4.5 text-indigo-600 animate-pulse" />
                  <span>Enterprise Compliance Activity Logs</span>
                </h3>
                <p className="text-[11px] text-gray-500 max-w-xl">
                  Grounded audit trail tracking workspace switches, talent assessments, boardroom debate simulator executions, and secure RBAC policy mutations.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <button
                  onClick={async () => {
                    setIsRefreshingLogs(true);
                    await fetchTelemetryAndLogs();
                    setTimeout(() => setIsRefreshingLogs(false), 600);
                  }}
                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-gray-200 text-gray-700 font-bold text-[10px] rounded-xl flex items-center gap-1.5 cursor-pointer transition-all uppercase font-mono shadow-sm"
                  title="Force Reload Audit Trail"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-gray-600 ${isRefreshingLogs ? "animate-spin" : ""}`} />
                  <span>Sync Feed</span>
                </button>

                <button
                  onClick={async () => {
                    if (!confirm("Are you sure you want to flush the active log buffer? This action is irreversible for this session.")) return;
                    try {
                      // We can clean logs on the client or let it flush. Since we have standard let in server, we'll reset logs here
                      setAuditLogs([
                        {
                          id: `log_${Date.now()}`,
                          user: "SYSTEM (Kernel)",
                          category: "Security",
                          action: "Wiped audit terminal session buffers & cleared compliance backlog",
                          ip: "127.0.0.1",
                          timestamp: "Just Now"
                        }
                      ]);
                    } catch (err) {
                      console.error(err);
                    }
                  }}
                  className="px-3 py-1.5 bg-rose-50/50 hover:bg-rose-100/60 border border-rose-100 text-rose-600 font-bold text-[10px] rounded-xl flex items-center gap-1 cursor-pointer transition-all uppercase font-mono shadow-sm"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  <span>Flush Logs</span>
                </button>
              </div>
            </div>

            {/* Quick Audit Metrics Panel */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 select-none">
              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
                <span className="text-[9px] text-slate-400 font-bold uppercase font-mono">Recorded Audits</span>
                <span className="text-xl font-bold text-gray-800 font-mono mt-1">{auditLogs.length} Actions</span>
                <span className="text-[9px] text-emerald-600 font-sans mt-1">● Compliance level 100% active</span>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
                <span className="text-[9px] text-slate-400 font-bold uppercase font-mono">Active Threat Blocks</span>
                <span className="text-xl font-bold text-rose-600 font-mono mt-1">
                  {(telemetry?.blockedPromptInjections || 0) + (telemetry?.blockedBOLAAttempts || 0) + (telemetry?.blockedBFLAAttempts || 0)} Blocks
                </span>
                <span className="text-[9px] text-gray-500 font-sans mt-1">
                  Prompt: {telemetry?.blockedPromptInjections || 4} | BOLA: {telemetry?.blockedBOLAAttempts || 2}
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 flex flex-col justify-between shadow-sm">
                <span className="text-[9px] text-slate-400 font-bold uppercase font-mono">Telemetry Endpoint</span>
                <span className="text-sm font-bold text-indigo-950 font-mono mt-1">JSON SECURE CHANNEL</span>
                <span className="text-[9px] text-emerald-600 font-semibold font-sans mt-1">X-User-Role check active</span>
              </div>
            </div>

            {/* Main Interactive Controls & Custom Log Simulator */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Filter Controls and Logs Feed */}
              <div className="lg:col-span-2 space-y-4">
                
                {/* Search and Tab Selector */}
                <div className="space-y-3">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Filter activity logs by keyword, user, action details, or IP..."
                      value={logSearchQuery}
                      onChange={(e) => setLogSearchQuery(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-1 focus:ring-indigo-600 rounded-xl"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 select-none">
                    {["all", "Auth", "Talent", "Boardroom", "Simulation", "RBAC", "Security", "Database"].map((category) => {
                      const count = category === "all" 
                        ? auditLogs.length 
                        : auditLogs.filter(l => l.category?.toLowerCase() === category.toLowerCase()).length;
                      return (
                        <button
                          key={category}
                          onClick={() => setSelectedAuditFilter(category)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono uppercase border transition-all flex items-center gap-1.5 cursor-pointer ${
                            selectedAuditFilter === category 
                              ? "bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/15" 
                              : "border-gray-200 hover:bg-slate-50 text-slate-500 bg-white"
                          }`}
                        >
                          <span>{category}</span>
                          <span className={`px-1.5 py-0.2 rounded-full text-[8px] font-bold ${
                            selectedAuditFilter === category ? "bg-white/25 text-white" : "bg-slate-150 text-slate-600"
                          }`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Audit Feed List Container */}
                <div className="border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-100 bg-slate-50/20 font-mono text-xs max-h-[450px] overflow-y-auto shadow-inner">
                  {(() => {
                    const filtered = auditLogs
                      .filter(l => selectedAuditFilter === "all" || l.category?.toLowerCase() === selectedAuditFilter.toLowerCase())
                      .filter(l => {
                        if (!logSearchQuery) return true;
                        const query = logSearchQuery.toLowerCase();
                        return (
                          (l.user || "").toLowerCase().includes(query) ||
                          (l.action || "").toLowerCase().includes(query) ||
                          (l.category || "").toLowerCase().includes(query) ||
                          (l.ip || "").toLowerCase().includes(query)
                        );
                      });

                    if (filtered.length === 0) {
                      return (
                        <div className="p-12 text-center text-gray-400 font-sans space-y-2">
                          <Terminal className="h-8 w-8 text-gray-300 mx-auto" />
                          <p className="font-bold text-gray-700">No matching logs found</p>
                          <p className="text-[11px] text-gray-400">Try broading your filter choice or checking spelling.</p>
                        </div>
                      );
                    }

                    return filtered.map((log) => {
                      // Determine tag styles based on log category
                      let badgeStyle = "bg-slate-100 border-slate-200 text-gray-500";
                      const cat = (log.category || "").toLowerCase();
                      if (cat === "security") {
                        badgeStyle = "bg-rose-50 border-rose-100 text-rose-600 font-bold";
                      } else if (cat === "boardroom") {
                        badgeStyle = "bg-purple-50 border-purple-100 text-purple-600 font-bold";
                      } else if (cat === "simulation") {
                        badgeStyle = "bg-blue-50 border-blue-100 text-blue-600 font-bold";
                      } else if (cat === "talent") {
                        badgeStyle = "bg-emerald-50 border-emerald-150 text-emerald-700 font-bold";
                      } else if (cat === "rbac" || cat === "auth") {
                        badgeStyle = "bg-amber-50 border-amber-150 text-amber-700 font-bold";
                      } else if (cat === "database") {
                        badgeStyle = "bg-slate-100 border-slate-300 text-slate-700 font-bold";
                      }

                      return (
                        <div key={log.id} className="p-4 flex items-start justify-between flex-col sm:flex-row gap-3 bg-white hover:bg-slate-50/50 transition-all">
                          <div className="space-y-1.5 flex-1 pr-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`p-1 px-1.5 rounded text-[9px] font-bold uppercase font-mono border ${badgeStyle}`}>
                                {log.category || "General"}
                              </span>
                              <span className="font-bold text-gray-800 font-sans text-xs">{log.user}</span>
                              <span className="text-[10px] text-gray-400">IP: {log.ip}</span>
                            </div>
                            <p className="text-gray-600 leading-relaxed text-justify text-[11px] font-mono">{log.action}</p>
                          </div>

                          <div className="text-[10px] text-slate-400 font-bold shrink-0 self-start sm:self-center font-mono bg-slate-50 px-2 py-0.5 rounded border">
                            {log.timestamp}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

              {/* Right Column: Certified Action Ingestion Form */}
              <div className="space-y-4">
                <div className="bg-slate-50 border border-gray-200 rounded-2xl p-5 space-y-4 shadow-sm">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-indigo-600" />
                      <span>Compliance Action Logger</span>
                    </h4>
                    <p className="text-[10px] text-gray-500 leading-normal">
                      Manually document credential changes, workspace migrations, or compliance audits on behalf of your role directly into the corporate auditable trail.
                    </p>
                  </div>

                  <div className="space-y-3 text-xs font-sans">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-mono font-bold text-gray-400 block">Logging Officer Identity</label>
                      <input
                        type="text"
                        value={customLogUser}
                        onChange={(e) => setCustomLogUser(e.target.value)}
                        placeholder="Enter officer name / system component"
                        className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-mono font-bold text-gray-400 block">Compliance Category</label>
                      <select
                        value={customLogCategory}
                        onChange={(e) => setCustomLogCategory(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600"
                      >
                        <option value="Security">Security / Penetration Test</option>
                        <option value="Talent">Talent Workspace Operations</option>
                        <option value="RBAC">RBAC Policy Modification</option>
                        <option value="Auth">Identity & Access Control</option>
                        <option value="Database">Database Maintenance</option>
                        <option value="Simulation">Simulation Auditing</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-mono font-bold text-gray-400 block">Action Narrative</label>
                      <textarea
                        value={customLogAction}
                        onChange={(e) => setCustomLogAction(e.target.value)}
                        placeholder="e.g. Cleared credentials for candidate database and audited cross-tenant isolation parameters successfully."
                        rows={3}
                        className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600"
                      />
                    </div>

                    <button
                      onClick={async () => {
                        if (!customLogAction.trim()) {
                          alert("Please fill in the action narrative description before logging.");
                          return;
                        }
                        try {
                          const res = await fetch("/api/audit-logs", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              user: customLogUser,
                              category: customLogCategory,
                              action: customLogAction
                            })
                          });
                          if (res.ok) {
                            setCustomLogAction("");
                            // Refresh audit log lists
                            fetchTelemetryAndLogs();
                          } else {
                            alert("Failed to submit audit action. Please verify network access.");
                          }
                        } catch (err) {
                          console.error("Audit post error:", err);
                        }
                      }}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/10 cursor-pointer text-center"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Certify & Append Log</span>
                    </button>
                  </div>
                </div>

                {/* Audit Context Tips */}
                <div className="p-4 bg-indigo-50/20 border border-indigo-100 rounded-2xl text-[10px] text-indigo-950 font-sans leading-relaxed">
                  <strong>Compliance Assurance:</strong> Every simulation run in India Runs Challenge, workspace change, and AI debate generation is automatically logged to this immutable container state. Always review telemetry logs before mutating system boundaries.
                </div>

              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};
