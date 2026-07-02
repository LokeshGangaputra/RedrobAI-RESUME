import React, { useState } from "react";
import { 
  User, 
  ShieldCheck, 
  Bell, 
  Palette, 
  Brain, 
  Save, 
  AlertTriangle, 
  Trash2, 
  Sliders,
  Check
} from "lucide-react";

interface SettingsDashboardProps {
  userRole: string;
  onChangeAppearance?: (config: { isDark: boolean; accent: string }) => void;
}

export const SettingsDashboard: React.FC<SettingsDashboardProps> = ({ userRole, onChangeAppearance }) => {
  const [activeSubTab, setActiveSubTab] = useState<"profile" | "security" | "notifications" | "appearance" | "ai_preferences">("profile");

  // Profile States
  const [displayName, setDisplayName] = useState("Jane Doe");
  const [title, setTitle] = useState("Principal Recruiter");
  const [bio, setBio] = useState("Tech-focused talent acquisition executive and AI intelligence enthusiast at Redrob Labs India.");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [twitter, setTwitter] = useState("https://twitter.com/janedoe_runs");
  const [linkedin, setLinkedin] = useState("https://linkedin.com/in/janedoe-runs");
  
  // Security States
  const [twoFAEnabled, setTwoFAEnabled] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [devices, setDevices] = useState([
    { id: 1, name: "Apple Macbook Pro 16\" (macOS)", location: "Bengaluru, India", active: true, ip: "103.24.45.18" },
    { id: 2, name: "iPhone 15 Pro Max (Safari Mobile)", location: "Mumbai, India", active: false, ip: "27.12.89.245" }
  ]);
  const [suspiciousAlerts, setSuspiciousAlerts] = useState([
    { id: 1, type: "Unknown IP Geoloc", text: "Login attempted from Bucharest, RO", time: "2 hours ago", resolved: false }
  ]);

  // Notifications States
  const [emailAlerts, setEmailAlerts] = useState({ candidateMatches: true, evaluationCompletions: true, billingSummaries: false });
  const [aiInsightAlerts, setAiInsightAlerts] = useState({ attritionRisk: true, hiddenGemDetects: true, hiringBottlenecks: false });

  // Appearance States
  const [mode, setMode] = useState<"light" | "dark" | "system">("light");
  const [accent, setAccent] = useState("indigo");
  const [fontScale, setFontScale] = useState(100);
  const [reducedMotion, setReducedMotion] = useState(false);

  // AI preference states
  const [selectedModel, setSelectedModel] = useState("gemini"); // gemini, gpt, claude, llama, local
  const [aiTemperature, setAiTemperature] = useState(0.5);
  const [tokenLimit, setTokenLimit] = useState(4096);
  const [promptTemplate, setPromptTemplate] = useState(
    "Assess candidate technical profiles and match against specifications. Highlight GitHub activity, notice velocities, and predicted longevity."
  );

  const [toast, setToast] = useState("");

  const handleSave = (msg: string) => {
    setToast(msg);
    if (activeSubTab === "appearance" && onChangeAppearance) {
      onChangeAppearance({
        isDark: mode === "dark",
        accent
      });
    }
    setTimeout(() => {
      setToast("");
    }, 2500);
  };

  const handleResolveAlert = (id: number) => {
    setSuspiciousAlerts(prev => prev.map(a => a.id === id ? { ...a, resolved: true } : a));
    handleSave("Security event flagged as resolved.");
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-fade-in">
      
      {/* Toast Alert */}
      {toast && (
        <div className="fixed top-20 right-8 z-[100] bg-slate-900 border border-slate-950 text-white rounded-2xl px-5 py-3 shadow-lg flex items-center space-x-2 text-xs font-semibold animate-slide-in">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>{toast}</span>
        </div>
      )}

      {/* Header Summary */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1 bg-indigo-50 px-2 py-0.5 rounded text-indigo-700 text-[10px] uppercase tracking-wider font-mono font-bold">
            <Sliders className="h-3 w-3" />
            <span>SaaS Control Rooms</span>
          </div>
          <h3 className="font-sans text-lg font-bold text-gray-950">
            Enterprise Profile Settings
          </h3>
          <p className="text-xs text-gray-400">
            Configure system configurations, security preferences, notification webhooks, layout theme modifiers, and AI engine templates.
          </p>
        </div>

        {/* Save specs globally */}
        <button
          onClick={() => handleSave("Global configurations updated successfully!")}
          className="flex items-center space-x-1.5 border border-indigo-650 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md shadow-indigo-600/15 transition-all cursor-pointer select-none shrink-0"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Persist Settings</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Navigation Sidebar SubTabbing */}
        <div className="w-full lg:w-64 shrink-0 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 select-none">
          <button
            onClick={() => setActiveSubTab("profile")}
            className={`flex items-center space-x-3 rounded-xl px-4 py-3 text-left text-xs font-bold tracking-tight shrink-0 transition-all ${
              activeSubTab === "profile" 
                ? "bg-slate-900 text-white shadow" 
                : "text-slate-600 hover:bg-white hover:text-gray-950"
            }`}
          >
            <User className="h-4 w-4" />
            <span>User Profile Overview</span>
          </button>

          <button
            onClick={() => setActiveSubTab("security")}
            className={`flex items-center space-x-3 rounded-xl px-4 py-3 text-left text-xs font-bold tracking-tight shrink-0 transition-all ${
              activeSubTab === "security" 
                ? "bg-slate-900 text-white shadow" 
                : "text-slate-600 hover:bg-white hover:text-gray-950"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Security Settings</span>
          </button>

          <button
            onClick={() => setActiveSubTab("notifications")}
            className={`flex items-center space-x-3 rounded-xl px-4 py-3 text-left text-xs font-bold tracking-tight shrink-0 transition-all ${
              activeSubTab === "notifications" 
                ? "bg-slate-900 text-white shadow" 
                : "text-slate-600 hover:bg-white hover:text-gray-950"
            }`}
          >
            <Bell className="h-4 w-4" />
            <span>Notification Settings</span>
          </button>

          <button
            onClick={() => setActiveSubTab("appearance")}
            className={`flex items-center space-x-3 rounded-xl px-4 py-3 text-left text-xs font-bold tracking-tight shrink-0 transition-all ${
              activeSubTab === "appearance" 
                ? "bg-slate-900 text-white shadow" 
                : "text-slate-600 hover:bg-white hover:text-gray-950"
            }`}
          >
            <Palette className="h-4 w-4" />
            <span>Appearance Toggles</span>
          </button>

          {/* AI configurations visible for specific roles (Recruiter, admin, super admin) */}
          <button
            onClick={() => setActiveSubTab("ai_preferences")}
            className={`flex items-center space-x-3 rounded-xl px-4 py-3 text-left text-xs font-bold tracking-tight shrink-0 transition-all ${
              activeSubTab === "ai_preferences" 
                ? "bg-slate-900 text-white shadow" 
                : "text-slate-600 hover:bg-white hover:text-gray-950"
            }`}
          >
            <Brain className="h-4 w-4" />
            <span>AI Model Tuning</span>
          </button>
        </div>

        {/* Primary Settings Form Area */}
        <div className="flex-1 rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
          
          {/* PROFILE FORM VIEW */}
          {activeSubTab === "profile" && (
            <div className="space-y-6">
              <h4 className="font-sans font-bold text-gray-950 text-base pb-3 border-b">Corporate Identity Overview</h4>
              
              {/* Profile Photo Mock upload */}
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative group select-none">
                  <div className="h-20 w-20 rounded-full bg-indigo-600 border border-indigo-200 flex items-center justify-center text-white text-2xl font-black shadow-md">
                    JD
                  </div>
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                    Upload
                  </div>
                </div>

                <div className="space-y-1.5 text-center sm:text-left">
                  <span className="text-xs font-bold text-gray-900 block font-sans">Jane Doe (You)</span>
                  <p className="text-[11px] text-gray-450">Maximum dimension 3MB. Support PNG, JPG, files. Mapped context role: <strong>{userRole}</strong></p>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Professional Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Personal Short Summary</label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl leading-relaxed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Assigned Contact Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Corporate License Tier</label>
                  <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs font-mono font-bold text-indigo-700 truncate capitalize">
                    {userRole === "Super Admin" ? "Unlimited Administrator" : "Organizational Pro Seat"}
                  </div>
                </div>

                {/* Social links */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">LinkedIn URL</label>
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">X (Twitter) URL</label>
                  <input
                    type="url"
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <button
                  onClick={() => handleSave("Personal profile summary persisted.")}
                  className="px-4 py-2.5 bg-slate-900 border border-slate-950 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Save Profile Details
                </button>
              </div>
            </div>
          )}

          {/* SECURITY FORM VIEW */}
          {activeSubTab === "security" && (
            <div className="space-y-6">
              <h4 className="font-sans font-bold text-gray-950 text-base pb-3 border-b">Critical Security Center</h4>

              {/* Password update form */}
              <div className="border border-gray-200 rounded-2xl p-4 md:p-6 space-y-4">
                <h5 className="text-xs font-bold text-gray-900 font-mono uppercase tracking-wider">Change Password Security Key</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Current Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full text-xs p-2.5 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-mono font-bold text-slate-400">New Secure Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full text-xs p-2.5 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      if (!currentPassword || !newPassword) return;
                      handleSave("Security verification key updated successfully.");
                      setCurrentPassword("");
                      setNewPassword("");
                    }}
                    className="px-4.5 py-2 border border-rose-600 hover:bg-rose-50 text-rose-700 font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Set New Password
                  </button>
                </div>
              </div>

              {/* 2FA multi factor activation */}
              <div className="flex items-center justify-between border border-gray-200 rounded-2xl p-5 bg-slate-50/20">
                <div className="space-y-1 pr-6">
                  <span className="text-xs font-bold text-gray-950 block">Two-Factor Authenticator (2FA)</span>
                  <p className="text-[11px] text-gray-400">Mandate dual authentications using mobile TOTP keys on active workspace entries.</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTwoFAEnabled(!twoFAEnabled);
                    handleSave(twoFAEnabled ? "Two-Factor authentication disengaged." : "Two-Factor verification sequence enforced.");
                  }}
                  className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    twoFAEnabled 
                      ? "bg-teal-650 text-teal-800 border-teal-200 bg-teal-50" 
                      : "bg-slate-100 text-slate-600 border-gray-200"
                  }`}
                >
                  {twoFAEnabled ? "Active (On)" : "Disabled (Off)"}
                </button>
              </div>

              {/* Alerts of suspicious log attempt */}
              {suspiciousAlerts.length > 0 && suspiciousAlerts.some(a => !a.resolved) && (
                <div className="border border-amber-250 bg-amber-50/50 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center space-x-1.5 text-amber-800 font-bold text-xs uppercase font-mono">
                    <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
                    <span>Suspicious Session Block Triggers ({suspiciousAlerts.filter(a => !a.resolved).length})</span>
                  </div>

                  <div className="divide-y divide-amber-100">
                    {suspiciousAlerts.filter(a => !a.resolved).map((alert) => (
                      <div key={alert.id} className="py-2 flex items-center justify-between text-xs">
                        <div className="space-y-0.5">
                          <span className="font-bold text-amber-900 block">{alert.type}</span>
                          <span className="text-[10px] text-amber-700 block">{alert.text} • {alert.time}</span>
                        </div>
                        <button
                          onClick={() => handleResolveAlert(alert.id)}
                          className="px-3.5 py-1.5 bg-amber-650 text-amber-900 font-bold text-[10px] uppercase rounded-lg border border-amber-300 bg-amber-100 hover:bg-amber-200 cursor-pointer"
                        >
                          Resolve Activity
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Sessions Lists */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-gray-900 font-mono uppercase tracking-wider block">Authorized Workspace Devices</span>
                <div className="border rounded-2xl overflow-hidden divide-y divide-gray-200">
                  {devices.map((device) => (
                    <div key={device.id} className="p-4 flex items-center justify-between text-xs bg-white">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-gray-900">{device.name}</span>
                          {device.active && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono animate-pulse">
                              Current Web Session
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-400">{device.location} | IP: {device.ip}</p>
                      </div>

                      {!device.active && (
                        <button
                          onClick={() => {
                            setDevices(prev => prev.filter(d => d.id !== device.id));
                            handleSave("Revoked session security token for device.");
                          }}
                          className="h-8 w-8 rounded-lg border border-gray-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors flex items-center justify-center cursor-pointer"
                          title="Revoke and wipe session"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATION PREFERENCES VIEW */}
          {activeSubTab === "notifications" && (
            <div className="space-y-6">
              <h4 className="font-sans font-bold text-gray-950 text-base pb-3 border-b">Corporate Notification Webhooks</h4>

              {/* Toggles */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-950 font-mono uppercase tracking-wider block">Candidate Alerts & Recruiting Actions</span>
                  
                  <div className="divide-y border rounded-2xl px-4 bg-white">
                    <div className="py-4 flex items-center justify-between text-xs">
                      <div className="space-y-0.5 pr-4">
                        <span className="font-bold text-gray-900 block">Candidate Hidden Gem Match Alerts</span>
                        <p className="text-[10px] text-slate-400">Receive immediate notifications when verified India Runs talent meets gem parameters.</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={aiInsightAlerts.hiddenGemDetects}
                        onChange={(e) => setAiInsightAlerts(prev => ({ ...prev, hiddenGemDetects: e.target.checked }))}
                        className="h-4.5 w-4.5 text-indigo-600 rounded"
                      />
                    </div>

                    <div className="py-4 flex items-center justify-between text-xs">
                      <div className="space-y-0.5 pr-4">
                        <span className="font-bold text-gray-900 block">Evaluation Completions</span>
                        <p className="text-[10px] text-slate-400">Trigger email telemetry whenever a candidate completes Boardroom or Simulator models.</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={emailAlerts.evaluationCompletions}
                        onChange={(e) => setEmailAlerts(prev => ({ ...prev, evaluationCompletions: e.target.checked }))}
                        className="h-4.5 w-4.5 text-indigo-600 rounded"
                      />
                    </div>

                    <div className="py-4 flex items-center justify-between text-xs">
                      <div className="space-y-0.5 pr-4">
                        <span className="font-bold text-gray-900 block">Attrition & At-Risk Insights</span>
                        <p className="text-[10px] text-slate-400">Get intelligence digests covering candidate attrition velocities in current domains.</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={aiInsightAlerts.attritionRisk}
                        onChange={(e) => setAiInsightAlerts(prev => ({ ...prev, attritionRisk: e.target.checked }))}
                        className="h-4.5 w-4.5 text-indigo-600 rounded"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-950 font-mono uppercase tracking-wider block">Federated Transmission Channel Defaults</span>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="border rounded-2xl p-4 text-center space-y-1.5">
                      <span className="font-mono text-[9px] font-bold text-slate-400 uppercase font-bold block">Transactional Email</span>
                      <span className="text-[10px] font-semibold text-emerald-700 block">Status: Connected</span>
                    </div>
                    <div className="border rounded-2xl p-4 text-center space-y-1.5">
                      <span className="font-mono text-[9px] font-bold text-slate-400 uppercase font-bold block">SMS Twilio Gateway</span>
                      <span className="text-[10px] font-semibold text-rose-500 block">Status: Inactive</span>
                    </div>
                    <div className="border rounded-2xl p-4 text-center space-y-1.5">
                      <span className="font-mono text-[9px] font-bold text-slate-400 uppercase font-bold block font-bold">In-App Push</span>
                      <span className="text-[10px] font-semibold text-emerald-700 block">Status: Engaged</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <button
                  onClick={() => handleSave("Notification subscriptions modified.")}
                  className="px-4.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Update Channels
                </button>
              </div>
            </div>
          )}

          {/* APPEARANCE DEFAULTS MODIFIERS */}
          {activeSubTab === "appearance" && (
            <div className="space-y-6">
              <h4 className="font-sans font-bold text-gray-950 text-base pb-3 border-b">Interface Aspect Tuning</h4>

              {/* Theme selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 select-none">
                <div 
                  onClick={() => setMode("light")}
                  className={`p-4 rounded-2xl border text-center space-y-2 cursor-pointer transition-all ${
                    mode === "light" ? "bg-slate-50 border-slate-900 ring-2 ring-slate-950/5 text-gray-950" : "border-gray-200 hover:bg-slate-50/50"
                  }`}
                >
                  <span className="text-xl">☀️</span>
                  <span className="text-xs font-bold block">Light Theme</span>
                  <span className="text-[9px] text-slate-400 leading-normal block">Pristine white slate backdrop paired with neat grey outlines.</span>
                </div>

                <div 
                  onClick={() => setMode("dark")}
                  className={`p-4 rounded-2xl border text-center space-y-2 cursor-pointer transition-all ${
                    mode === "dark" ? "bg-slate-900 border-slate-950 ring-2 ring-slate-950/5 text-slate-100" : "border-gray-200 hover:bg-slate-50/50"
                  }`}
                >
                  <span className="text-xl">🌙</span>
                  <span className="text-xs font-bold block">Cosmic Dark</span>
                  <span className="text-[9px] text-slate-400 leading-normal block">Immersive slate shades comfortable for long technical sessions.</span>
                </div>

                <div 
                  onClick={() => setMode("system")}
                  className={`p-4 rounded-2xl border text-center space-y-2 cursor-pointer transition-all ${
                    mode === "system" ? "bg-slate-50 border-indigo-400 text-gray-900" : "border-gray-200 hover:bg-slate-50/50"
                  }`}
                >
                  <span className="text-xl">🖥️</span>
                  <span className="text-xs font-bold block">System Mode</span>
                  <span className="text-[9px] text-slate-400 leading-normal block">Sync default theme to your browser settings or OS.</span>
                </div>
              </div>

              {/* Accent Color selections */}
              <div className="space-y-2 select-none">
                <span className="text-xs font-bold text-gray-900 font-mono uppercase tracking-wider block">Enterprise Branding Color Accent</span>
                <div className="flex items-center space-x-3">
                  {["indigo", "emerald", "blue", "amber", "rose"].map((cColor) => {
                    const mappedBg = cColor === "indigo" ? "bg-indigo-600" : (cColor === "emerald" ? "bg-emerald-500" : (cColor === "blue" ? "bg-blue-500" : (cColor === "amber" ? "bg-amber-500" : "bg-rose-500")));
                    return (
                      <button
                        key={cColor}
                        onClick={() => setAccent(cColor)}
                        className={`h-9 w-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${mappedBg} ${
                          accent === cColor ? "ring-4 ring-offset-2 ring-slate-800 scale-110" : "opacity-80 hover:opacity-100"
                        }`}
                      >
                        {accent === cColor && <Check className="h-4.5 w-4.5 text-white" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Text accessibility modifiers */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-gray-500 font-medium">
                    <span>A11y Font Scaling Modifier</span>
                    <span className="font-mono font-bold text-indigo-600">{fontScale}%</span>
                  </div>
                  <input
                    type="range"
                    min="85"
                    max="125"
                    step="5"
                    value={fontScale}
                    onChange={(e) => setFontScale(Number(e.target.value))}
                    className="w-full accent-indigo-650"
                  />
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-2xl">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-gray-950 block">Reduced Applet Motions (WCAG)</span>
                    <p className="text-[10px] text-slate-400 font-sans">Disable structural zoom and bounce transitions across custom panels.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={(e) => setReducedMotion(e.target.checked)}
                    className="h-4.5 w-4.5 text-indigo-600 rounded"
                  />
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <button
                  onClick={() => handleSave("Visual layouts customized.")}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Confirm Font Settings
                </button>
              </div>
            </div>
          )}

          {/* AI PREFERENCES MODEL TUNING */}
          {activeSubTab === "ai_preferences" && (
            <div className="space-y-6">
              <h4 className="font-sans font-bold text-gray-950 text-base pb-3 border-b">Cognitive Model Tuning Controls</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Authorized LLM Provider</label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                  >
                    <option value="gemini">Google Gemini 2.5 Flash / Pro (Default)</option>
                    <option value="gpt">OpenAI GPT-4o Enterprise Client</option>
                    <option value="claude">Anthropic Claude 3.5 Sonnet</option>
                    <option value="llama">Meta Llama-3-70B (Server-side API inference)</option>
                    <option value="local">Redrob Local Fallback Expert Matrix</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400">Max Token Out Cap</label>
                  <input
                    type="number"
                    value={tokenLimit}
                    onChange={(e) => setTokenLimit(Number(e.target.value))}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl font-mono"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <div className="flex justify-between text-[11px] text-gray-500 font-medium">
                    <span>Generative Creativity Temperature</span>
                    <span className="font-mono text-indigo-600 font-bold">{aiTemperature} (Balanced)</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="1.2"
                    step="0.1"
                    value={aiTemperature}
                    onChange={(e) => setAiTemperature(Number(e.target.value))}
                    className="w-full accent-indigo-650 shrink-0"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 font-medium font-sans">
                    <span>0.0 Deterministic Metrics</span>
                    <span>1.2 Experimental/Creative</span>
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block">Custom Prompt Grounding Template</label>
                  <textarea
                    rows={4}
                    value={promptTemplate}
                    onChange={(e) => setPromptTemplate(e.target.value)}
                    className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-750 font-mono rounded-xl leading-relaxed text-justify"
                  />
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <button
                  onClick={() => handleSave("AI model tuning profile saved successfully.")}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Apply Tuned Hyperparameters
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};
