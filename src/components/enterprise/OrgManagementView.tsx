import React, { useState, useEffect } from "react";
import { 
  Building2, 
  CreditCard, 
  UserPlus, 
  ArrowUpRight, 
  Check, 
  Award, 
  Zap, 
  Briefcase, 
  Trash2,
  RefreshCw,
  FileText,
  DollarSign
} from "lucide-react";
import { useNotification } from "../../context/NotificationContext";

interface OrgManagementViewProps {
  currentOrg: string;
  userRole: string;
  onOrganizationSwitched: (orgName: string) => void;
}

export const OrgManagementView: React.FC<OrgManagementViewProps> = ({ 
  currentOrg, 
  userRole, 
  onOrganizationSwitched 
}) => {
  const { success, error: toastError } = useNotification();
  const [activeTab, setActiveTab] = useState<"tenants" | "billing" | "members">("tenants");
  const [tenantList, setTenantList] = useState<any[]>([]);

  // Billing states
  const [currentPlan, setCurrentPlan] = useState<"Free" | "Pro" | "Enterprise">("Pro");
  const [seatSeatsNeeded, setSeatSeatsNeeded] = useState(8);
  const [invoices, setInvoices] = useState([
    { id: "INV-2026-004", period: "June 2026", amount: 480, status: "Paid", downloadName: "Invoice_June_2026.pdf" },
    { id: "INV-2026-003", period: "May 2026", amount: 480, status: "Paid", downloadName: "Invoice_May_2026.pdf" },
    { id: "INV-2026-002", period: "April 2026", amount: 320, status: "Paid", downloadName: "Invoice_April_2026.pdf" }
  ]);

  // Members states
  const [members, setMembers] = useState<any[]>([]);

  // Connect and synchronize via real-time SSE update stream
  useEffect(() => {
    // 1. Load initial tenants
    fetch("/api/tenants")
      .then(res => res.json())
      .then(data => {
        const mapped = data.map((t: any) => ({
          ...t,
          active: t.name === currentOrg
        }));
        setTenantList(mapped);
      })
      .catch(err => console.error("Error fetching tenants:", err));

    // 2. Load initial members
    fetch("/api/members")
      .then(res => res.json())
      .then(data => setMembers(data))
      .catch(err => console.error("Error fetching members:", err));

    // 3. Listen to real-time events from server
    const es = new EventSource("/api/updates");

    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === "tenant_created") {
          setTenantList(prev => {
            if (prev.some(t => t.name === payload.data.name)) return prev;
            return [...prev, { ...payload.data, active: false }];
          });
        } else if (payload.type === "tenant_switched") {
          setTenantList(prev => prev.map(t => ({
            ...t,
            active: t.name === payload.data
          })));
          onOrganizationSwitched(payload.data);
        } else if (payload.type === "member_created") {
          setMembers(prev => {
            if (prev.some(m => m.id === payload.data.id)) return prev;
            return [...prev, payload.data];
          });
        } else if (payload.type === "member_updated") {
          setMembers(prev => prev.map(m => m.id === payload.data.id ? payload.data : m));
        } else if (payload.type === "member_deleted") {
          setMembers(prev => prev.filter(m => m.id !== payload.data.id));
        }
      } catch (err) {
        console.error("Error processing update event:", err);
      }
    };

    return () => {
      es.close();
    };
  }, [currentOrg, onOrganizationSwitched]);

  const handleSwitchTenant = async (orgName: string) => {
    try {
      const res = await fetch(`/api/tenants/${encodeURIComponent(orgName)}/active`, {
        method: "PUT"
      });
      if (res.ok) {
        setTenantList(prev => prev.map(t => ({ ...t, active: t.name === orgName })));
        onOrganizationSwitched(orgName);
        success(`Active organization successfully switched to ${orgName}.`, "Workspace Switched");
      } else {
        toastError("Failed to switch active organization.", "Switch Failed");
      }
    } catch (err) {
      console.error("Error switching tenant:", err);
      toastError("Failed to connect to the server to change workspaces.", "Switch Failed");
    }
  };

  const calculateCost = () => {
    const rate = currentPlan === "Free" ? 0 : (currentPlan === "Pro" ? 40 : 120);
    return rate * seatSeatsNeeded;
  };

  const handlePromoteMember = async (memberId: string, nextRole: string) => {
    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole })
      });
      if (res.ok) {
        const updated = await res.json();
        setMembers(prev => prev.map(m => m.id === memberId ? updated : m));
      }
    } catch (err) {
      console.error("Error promoting member:", err);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in">
      
      {/* Visual Workspace banner */}
      <div className="rounded-3xl border border-gray-200 p-6 md:p-8 bg-slate-900 text-white relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="absolute inset-0 bg-gradient-to-r from-teal-950/40 to-slate-900 opacity-60"></div>
        <div className="relative z-10 space-y-2 max-w-xl">
          <div className="inline-flex items-center space-x-1.5 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/20 text-teal-300 text-[10px] font-mono tracking-wider uppercase font-bold">
            <Building2 className="h-3 w-3" />
            <span>Active Enterprise: {currentOrg}</span>
          </div>
          <h3 className="font-sans text-xl font-bold">Organization & Multi-Tenant Dashboard</h3>
          <p className="text-xs text-slate-300 leading-relaxed text-justify">
            Handle multiple remote business workspaces, upgrade subscription seat billing telemetry, examine historic invoice registers, and manage direct RBAC permissions.
          </p>
        </div>

        <div className="relative z-10 p-4 rounded-2xl bg-white/5 border border-white/10 shrink-0 text-center select-none min-w-[150px]">
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold block">Current Active Plan</span>
          <span className="font-sans text-2xl font-black block text-teal-400 uppercase tracking-tight flex items-center justify-center gap-1.5 mt-1.5">
            <Zap className="h-5 w-5 fill-teal-400" />
            <span>{currentPlan}</span>
          </span>
        </div>
      </div>

      {/* Selector Subtabs */}
      <div className="flex border-b border-gray-200 gap-2 overflow-x-auto select-none">
        <button
          onClick={() => setActiveTab("tenants")}
          className={`py-3 px-4 text-xs font-bold font-sans border-b-2 transition-all shrink-0 ${
            activeTab === "tenants" 
              ? "border-slate-900 text-slate-950 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Multi-Tenant Organizations
        </button>

        <button
          onClick={() => setActiveTab("billing")}
          className={`py-3 px-4 text-xs font-bold font-sans border-b-2 transition-all shrink-0 ${
            activeTab === "billing" 
              ? "border-slate-900 text-slate-950 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Subscriptions & Billing
        </button>

        <button
          onClick={() => setActiveTab("members")}
          className={`py-3 px-4 text-xs font-bold font-sans border-b-2 transition-all shrink-0 ${
            activeTab === "members" 
              ? "border-slate-900 text-slate-950 font-bold" 
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Workspace Seat Members ({members.length})
        </button>
      </div>

      {/* Main Switch Space */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
        
        {/* TENANTS SWITCHER */}
        {activeTab === "tenants" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-900 font-mono uppercase tracking-wider block">Registered Workspaces</span>
              <button 
                onClick={async () => {
                  const oName = prompt("Enter new Organization workspace name:") || "";
                  if (!oName) return;
                  const hqCity = prompt("Enter headquarters location (e.g. Hyderabad, India):") || "India";
                  const oSize = prompt("Enter company scale (e.g. 51-200):") || "51-200";
                  try {
                    const res = await fetch("/api/tenants", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: oName, hq: hqCity, size: oSize, domain: "Staffing Integration" })
                    });
                    if (res.ok) {
                      const newlyCreated = await res.json();
                      setTenantList(prev => {
                        if (prev.some(t => t.name === newlyCreated.name)) return prev;
                        return [...prev, newlyCreated];
                      });
                    }
                  } catch (err) {
                    console.error("Error provisioning workspace:", err);
                  }
                }}
                className="px-3.5 py-1.5 border border-indigo-650 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-sm shadow-indigo-600/10 cursor-pointer"
              >
                Provision Workspace
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tenantList.map((tenant) => (
                <div 
                  key={tenant.name}
                  onClick={() => handleSwitchTenant(tenant.name)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 text-left ${
                    tenant.active 
                      ? "border-indigo-600 bg-indigo-50/10 shadow-sm shadow-indigo-100" 
                      : "border-gray-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900">{tenant.name}</span>
                      {tenant.active && (
                        <span className="inline-flex items-center space-x-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-mono">
                          <Check className="h-3 w-3" />
                          <span>Active Environment</span>
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 block font-sans">HQ: {tenant.hq} | Scale: {tenant.size} workers</span>
                    <span className="text-[10px] text-gray-400 block font-sans">Specialty: {tenant.domain}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSwitchTenant(tenant.name);
                    }}
                    className={`mt-2 w-full py-2 rounded-xl text-[10px] font-bold uppercase transition-all border cursor-pointer ${
                      tenant.active 
                        ? "bg-slate-900 border-slate-950 text-white" 
                        : "border-gray-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {tenant.active ? "Currently Loaded" : "Mount Workspace"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BILLING MANAGER */}
        {activeTab === "billing" && (
          <div className="space-y-6">
            
            {/* Package selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 select-none">
              
              {/* Free */}
              <div 
                onClick={() => setCurrentPlan("Free")}
                className={`p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between min-h-[160px] ${
                  currentPlan === "Free" ? "border-slate-900 bg-slate-50/20 ring-1 ring-slate-950" : "border-gray-200 hover:bg-slate-50/50"
                }`}
              >
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-900 block font-sans">SaaS Free Trial Sandbox</span>
                  <span className="font-sans text-2xl font-black block tracking-tight text-gray-900">INR 0 <span className="text-[10px] font-sans font-bold text-gray-450 uppercase">/ Seat</span></span>
                  <p className="text-[10px] text-gray-400 leading-normal text-justify">Ideal for prototyping or hackathons. Evaluation volume bounded to 3 candidates.</p>
                </div>
                <span className="text-[10px] uppercase font-mono font-bold text-gray-450 block pt-3 border-t">Prototypers default</span>
              </div>

              {/* Pro */}
              <div 
                onClick={() => setCurrentPlan("Pro")}
                className={`p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between min-h-[160px] ${
                  currentPlan === "Pro" ? "border-indigo-600 bg-indigo-50/5 ring-1 ring-indigo-550" : "border-gray-200 hover:bg-slate-50/50"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-900 block font-sans">Professional Corporate Pack</span>
                    <span className="p-0.5 px-1.5 rounded bg-indigo-100 font-mono text-[9px] font-bold text-indigo-700 uppercase">Popular</span>
                  </div>
                  <span className="font-sans text-2xl font-black block tracking-tight text-indigo-900">INR 3,200 <span className="text-[10px] font-sans font-bold text-indigo-400 uppercase">/ Seat (Mo)</span></span>
                  <p className="text-[10px] text-slate-550 leading-normal text-justify">Adds unrestricted India Runs challenges mapping and custom AI Boardrooms.</p>
                </div>
                <span className="text-[10px] uppercase font-mono font-bold text-indigo-800 block pt-3 border-t">Enterprise ready</span>
              </div>

              {/* Enterprise */}
              <div 
                onClick={() => setCurrentPlan("Enterprise")}
                className={`p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between min-h-[160px] ${
                  currentPlan === "Enterprise" ? "border-slate-900 bg-slate-50/20 ring-1 ring-slate-950" : "border-gray-200 hover:bg-slate-50/50"
                }`}
              >
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-900 block font-sans">High-Security Enterprise</span>
                  <span className="font-sans text-2xl font-black block tracking-tight text-gray-950">INR 9,600 <span className="text-[10px] font-sans font-bold text-gray-450 uppercase">/ Seat (Mo)</span></span>
                  <p className="text-[10px] text-gray-450 leading-normal text-justify">Includes dedicated hosting clusters, JWT configurations & SAML SSO handshakes.</p>
                </div>
                <span className="text-[10px] uppercase font-mono font-bold text-gray-450 block pt-3 border-t">Enterprise unlimited</span>
              </div>

            </div>

            {/* Sliding costs calculator */}
            <div className="border rounded-2xl p-5 space-y-4">
              <span className="text-xs font-bold text-gray-900 font-mono uppercase tracking-wider block">Real-time SaaS Cost Calculator</span>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
                  <span>Provisioned User Seat Licenses</span>
                  <span className="font-mono text-indigo-650 font-bold">{seatSeatsNeeded} Seats</span>
                </div>
                
                <input
                  type="range"
                  min="2"
                  max="100"
                  value={seatSeatsNeeded}
                  onChange={(e) => setSeatSeatsNeeded(Number(e.target.value))}
                  className="w-full accent-indigo-650"
                />
              </div>

              <div className="pt-3 border-t flex items-center justify-between text-xs font-bold text-gray-900 bg-slate-50 rounded-xl px-4 py-3">
                <span>Computed Combined Monthly Payment:</span>
                <span className="text-base text-indigo-700 font-extrabold font-mono">INR {(calculateCost() * 80).toLocaleString()} (approx USD ${calculateCost()})</span>
              </div>
            </div>

            {/* Invoices register */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-gray-900 font-mono uppercase tracking-wider block">Billing Invoice History</span>
              <div className="border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-100">
                {invoices.map((inv) => (
                  <div key={inv.id} className="p-4 flex items-center justify-between text-xs bg-white hover:bg-slate-50/50">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-semibold text-gray-900">{inv.id}</span>
                        <span className="font-sans text-gray-405">• {inv.period}</span>
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold font-sans">Payment Received ({inv.status})</span>
                    </div>

                    <div className="flex items-center space-x-4">
                      <span className="font-mono font-bold text-gray-900">INR {(inv.amount * 80).toLocaleString()}</span>
                      <button
                        onClick={() => {
                          const customInvoiceDetails = `=== BILLING REAL INVOICE ===\nInvoice ID: ${inv.id}\nFiscal Period: ${inv.period}\nRecipient Org: ${currentOrg}\nLine seats: ${seatSeatsNeeded}\nPaid Amount: INR ${(inv.amount * 80).toLocaleString()}\nStatus: Verified Complete\nSecurity Hash: sha256_e1c84f69`;
                          const blob = new Blob([customInvoiceDetails], { type: "text/plain" });
                          const link = document.createElement("a");
                          link.href = URL.createObjectURL(blob);
                          link.download = inv.downloadName;
                          link.click();
                        }}
                        className="p-1 px-2 border border-gray-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-[10px] uppercase font-mono font-bold rounded-lg flex items-center space-x-1 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Receipt</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* WORKSPACE SEATS MEMBERS */}
        {activeTab === "members" && (
          <div className="space-y-4">
            
            <div className="flex items-center justify-between flex-col sm:flex-row gap-4">
              <span className="text-xs font-bold text-gray-900 font-mono uppercase tracking-wider block">Corporate Assigned Workspace Seats</span>
              
              <button 
                onClick={async () => {
                  const mName = prompt("Enter team member name:") || "";
                  if (!mName) return;
                  const mEmail = prompt("Enter corporate email:") || "";
                  if (!mEmail) return;
                  try {
                    const res = await fetch("/api/members", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ name: mName, email: mEmail, role: "Interviewer" })
                    });
                    if (res.ok) {
                      const newlyCreated = await res.json();
                      setMembers(prev => {
                        if (prev.some(m => m.id === newlyCreated.id)) return prev;
                        return [...prev, newlyCreated];
                      });
                    }
                  } catch (err) {
                    console.error("Error inviting workspace member:", err);
                  }
                }}
                className="w-full sm:w-auto px-4 py-2 border border-indigo-650 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm shadow-indigo-650/10"
              >
                <UserPlus className="h-4 w-4" />
                <span>Invite Workspace Member</span>
              </button>
            </div>

            <div className="border border-gray-200 rounded-2xl overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse min-w-[500px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-gray-200 font-mono text-[9px] uppercase tracking-wider font-bold text-slate-400">
                    <th className="p-4">Staff Member</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">RBAC Level</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-155">
                  {members.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-gray-950 font-sans">{member.name}</td>
                      <td className="p-4 font-mono text-[10px] text-gray-500">{member.email}</td>
                      <td className="p-4">
                        <select
                          value={member.role}
                          onChange={(e) => handlePromoteMember(member.id, e.target.value)}
                          className="text-xs p-1 px-2 border border-gray-200 bg-white rounded-lg focus:outline-none text-slate-800"
                        >
                          <option value="Super Admin">Super Admin</option>
                          <option value="Admin">Admin</option>
                          <option value="Organization Owner">Org Owner</option>
                          <option value="Recruitment Lead">Recruitment Lead</option>
                          <option value="Recruiter">Recruiter</option>
                          <option value="Hiring Manager">Hiring Manager</option>
                          <option value="Interviewer">Interviewer</option>
                          <option value="Guest">Guest</option>
                        </select>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={async () => {
                            try {
                              const res = await fetch(`/api/members/${member.id}`, {
                                method: "DELETE"
                              });
                              if (res.ok) {
                                setMembers(prev => prev.filter(m => m.id !== member.id));
                              }
                            } catch (err) {
                              console.error("Error revoking member seat:", err);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors inline cursor-pointer"
                          title="Revoke seat license"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
