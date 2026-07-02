import React, { useState } from "react";
import { 
  ShieldCheck, 
  Settings, 
  HelpCircle, 
  Terminal, 
  UserPlus, 
  Sliders, 
  Sparkles, 
  CheckCircle2, 
  Info,
  Lock,
  Search
} from "lucide-react";
import { useSearch, useSearchFilters } from "../context/SearchContext";

export default function SettingsView() {
  const { query, setQuery } = useSearch();
  const { filterSettings } = useSearchFilters();

  const [activeRole, setActiveRole] = useState<"recruiter" | "admin" | "manager">("recruiter");
  const [enableAuditLogs, setEnableAuditLogs] = useState(true);
  const [apiKeyVerified, setApiKeyVerified] = useState(true);

  const roles = [
    {
      id: "recruiter",
      title: "Recruiter Specialist",
      desc: "Full access to Candidate parser, Multi-Agent Debate triggers, and outcome simulator tools.",
      rights: ["Read", "Write", "Parse CV", "Debate board"]
    },
    {
      id: "manager",
      title: "Hiring Manager",
      desc: "Read candidates Career DNA profiles, audit simulator progress, configure vacancies.",
      rights: ["Read", "Create vacancies", "Read simulations"]
    },
    {
      id: "admin",
      title: "Executive System Admin",
      desc: "Comprehensive authority regarding compensation presets, JWT audit settings, and security overrides.",
      rights: ["Read", "Write", "Delete records", "Overhaul core weights"]
    }
  ];

  const filteredRoles = filterSettings(roles);

  return (
    <div id="settings-container" className="p-6 space-y-6 max-h-[calc(100vh-5rem)] overflow-y-auto animate-fade-in text-slate-805">
      
      {/* HEADER SECTION ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">System Platform Settings</h2>
          <p className="text-slate-500 text-sm">Configure environment credentials, adjust role hierarchy permissions, and audit secure upload flags.</p>
        </div>
        
        {/* Settings view local / global search input */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search platform settings..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 bg-white text-slate-800"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        
        {/* ROLE BASED ACCESS CARD */}
        <div className="lg:col-span-8 bg-white p-6 border border-slate-200 rounded-2xl shadow-sm space-y-5">
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-indigo-650" />
            <h4 className="text-sm font-bold text-slate-900 uppercase">Role-Based Access Authority (RBAC)</h4>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            The platform supports secure JWT authentication and strict compartmentalization. Switch your target profile role below to examine direct functional permissions indices:
          </p>

          <div className="grid sm:grid-cols-3 gap-4">
            {filteredRoles.length === 0 ? (
              <div className="col-span-3 text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50">
                No matching settings roles found.
              </div>
            ) : (
              filteredRoles.map((rol) => {
                const active = activeRole === rol.id;
                return (
                  <div 
                    key={rol.id}
                    onClick={() => setActiveRole(rol.id as any)}
                    className={`p-4 border rounded-xl cursor-pointer transition-all ${active ? "border-indigo-600 bg-indigo-50/10 shadow-sm" : "border-slate-150 hover:border-slate-350 bg-white"}`}
                  >
                    <h5 className="text-xs font-bold text-slate-900 flex items-center justify-between">
                      {rol.title}
                      {active && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </h5>
                    <p className="text-[10px] text-slate-500 mt-1.5 leading-snug">{rol.desc}</p>
                    
                    <div className="flex flex-wrap gap-1 mt-4">
                      {rol.rights.map((r, i) => (
                        <span key={i} className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-[8px] font-mono rounded text-slate-500">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* SECURITY & API VERITIES */}
        <div className="lg:col-span-4 bg-white p-6 border border-slate-200 rounded-2xl shadow-sm space-y-5">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4.5 h-4.5 text-indigo-600" />
            <h4 className="text-sm font-bold text-slate-900 uppercase">Backplane Audit Check</h4>
          </div>

          <div className="space-y-3 font-mono">
            
            <div className="p-3 bg-zinc-50 border border-zinc-150 rounded-xl space-y-1">
              <span className="text-[8px] text-zinc-400 block uppercase font-bold">API Ingress Stream</span>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-700 font-bold">GEMINI_API_KEY</span>
                <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[9px] font-bold">Verified Injected</span>
              </div>
            </div>

            <div className="p-3 bg-zinc-50 border border-zinc-150 rounded-xl space-y-1">
              <span className="text-[8px] text-zinc-400 block uppercase font-bold">Model Architecture Selection</span>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-700 font-semibold">gemini-3.5-flash</span>
                <span className="text-slate-400 font-bold text-[9px]">LATEST</span>
              </div>
            </div>

            <div className="p-3 bg-zinc-50 border border-zinc-150 rounded-xl space-y-1">
              <span className="text-[8px] text-zinc-400 block uppercase font-bold">Server Routing Path</span>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-700 font-semibold">Vite Ingress proxy</span>
                <span className="text-indigo-600 font-bold text-[9px]">Port: 3000</span>
              </div>
            </div>

          </div>

          <div className="p-4 bg-zinc-950 text-slate-205 rounded-xl text-xs space-y-1 leading-relaxed">
            <span className="text-[9px] font-mono text-indigo-400 font-bold block uppercase">Operational Integrity Safe</span>
            <p className="text-[10px] text-zinc-400">
              Platform uploads utilize sandbox file compression rules, checking payloads for malicious scripts dynamically before committing records to persistent memory.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
