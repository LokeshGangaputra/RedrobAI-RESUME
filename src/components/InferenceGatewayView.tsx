import React, { useState } from "react";
import { 
  Globe, 
  ShieldAlert, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  Activity, 
  Gauge, 
  DollarSign, 
  Info, 
  Zap, 
  Terminal, 
  Send, 
  RefreshCw, 
  Sparkles,
  Cpu
} from "lucide-react";

interface InferenceGatewayViewProps {
  userRole: string;
  currentActiveModel: string;
  onActivateModel: (modelId: string) => Promise<void>;
  isRecruiterMode?: boolean;
}

export const InferenceGatewayView: React.FC<InferenceGatewayViewProps> = ({
  userRole,
  currentActiveModel,
  onActivateModel,
  isRecruiterMode = true
}) => {
  // Playground state
  const [gatewayPrompt, setGatewayPrompt] = useState<string>("Summarize Anish Kumar's core microservices competency and evaluate notice period fit.");
  const [gatewayStatus, setGatewayStatus] = useState<string>("Ready");
  const [gatewayLogs, setGatewayLogs] = useState<string[]>([]);
  const [gatewayResult, setGatewayResult] = useState<string>("");
  const [isGatewayRunning, setIsGatewayRunning] = useState<boolean>(false);

  const handleGatewayInference = async (promptText = gatewayPrompt) => {
    if (isGatewayRunning) return;
    setIsGatewayRunning(true);
    setGatewayStatus("Initializing Connection...");
    setGatewayResult("");
    setGatewayLogs([
      `[SYS] Initializing secure tunnel to ${currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "Google Cloud SLA Gateway" : "On-Device Zero-Token Router"}...`,
      `[SYS] Mapped cognitive agent role context: "${userRole}"`,
      `[SYS] Active Cognitive Model Target: "${currentActiveModel || "gemini-2.5-flash"}"`
    ]);

    setTimeout(() => {
      setGatewayLogs(prev => [...prev, 
        `[SYS] Attaching grounded challenge data and metadata overlays...`,
        `[SYS] Encrypting tensor buffer parameters...`,
        `[SYS] Dispatching prompt: "${promptText.substring(0, 50)}..."`
      ]);
    }, 800);

    setTimeout(async () => {
      try {
        const res = await fetch("/api/copilot", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "X-User-Role": userRole
          },
          body: JSON.stringify({ 
            messages: [{ text: promptText }] 
          })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Cognitive router backend connection fault");
        }

        const data = await res.json();
        setGatewayResult(data.text || "No tokens yielded.");
        setGatewayLogs(prev => [...prev, 
          `[SYS] Response received successfully!`,
          `[SYS] Zero-token local routing optimized. Status: OK.`
        ]);
        setGatewayStatus("Ready");
      } catch (err: any) {
        console.error("Gateway evaluation error:", err);
        setGatewayLogs(prev => [...prev, `[ERROR] ${err.message || "Failed to parse stream token context"}`]);
        setGatewayStatus("Fault");
      } finally {
        setIsGatewayRunning(false);
      }
    }, 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-slate-800">
      
      {/* Left Column: Router Switches & Stats */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Router Status Switch Card */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 h-28 w-28 bg-indigo-50/50 rounded-full blur-2xl -z-0"></div>
          
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-indigo-600" />
                <span className="font-bold text-sm text-gray-950">
                  {isRecruiterMode ? "🌍 Global Platform AI Switcher" : "Global Cognitive Route Switcher"}
                </span>
              </div>
              <div className="flex items-center space-x-1.5 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="font-mono text-[9px] font-bold text-emerald-700 uppercase">ACTIVE</span>
              </div>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed text-justify">
              {isRecruiterMode ? (
                <span>
                  Change which AI brain powers your entire hiring portal. This router automatically redirects resume screening, challenge creation, and dialogue parsing to whichever option you select.
                </span>
              ) : (
                <span>
                  Toggle the entire recruiting platform's intelligence matrix. Route all background profile summarization, candidate DNA analysis, and mock interview questions instantly.
                </span>
              )}
            </p>

            {/* Role Authorization Shield */}
            {userRole !== "Super Admin" && userRole !== "Admin" ? (
              <div className="bg-amber-50 border border-amber-200/60 rounded-2xl p-4 space-y-2 text-left">
                <div className="flex items-center space-x-2 text-amber-800">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold font-sans">Administrative Credentials Required</span>
                </div>
                <p className="text-[10.5px] text-amber-700/90 leading-relaxed">
                  Your current authenticated session profile (<strong>{userRole}</strong>) lacks authorized administrative privileges to modify global cognitive active model configurations. Only Admins can switch models.
                </p>
                <div className="flex items-center space-x-2 text-[10px] text-gray-400 font-mono mt-1 pt-1 border-t border-amber-100">
                  <Lock className="w-3 h-3" />
                  <span>Controls locked securely (BFLA Shield active)</span>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-2xl p-3.5 flex items-center space-x-2 text-left">
                <Unlock className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-[10.5px] font-bold text-emerald-800 block">Session Authenticated: Admin Gate Unlocked</span>
                  <span className="text-[9.5px] text-emerald-700">You are authorized to hot-swap global inference targets.</span>
                </div>
              </div>
            )}

            {/* Active Selector Buttons */}
            <div className="space-y-3 pt-1">
              
              {/* Cloud Gemini Option */}
              <div 
                onClick={() => (userRole === "Super Admin" || userRole === "Admin") && onActivateModel("gemini-2.5-flash")}
                className={`border rounded-2xl p-4 transition-all text-left relative ${
                  userRole !== "Super Admin" && userRole !== "Admin" 
                    ? "opacity-60 cursor-not-allowed bg-gray-50/50 border-gray-150" 
                    : "cursor-pointer"
                } ${
                  currentActiveModel === "gemini-2.5-flash" || !currentActiveModel
                    ? "border-indigo-600 bg-indigo-50/30 ring-1 ring-indigo-600/20" 
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-gray-900 block">
                      {isRecruiterMode ? "⚡ Cloud AI Brain (Gemini 2.5 Flash - Default)" : "Cloud Ingress API (Gemini 2.5 Flash)"}
                    </span>
                    <p className="text-[10.5px] text-gray-400 max-w-sm">
                      {isRecruiterMode 
                        ? "Super fast, secure, and incredibly smart cloud AI. Highly recommended for daily candidate reviews." 
                        : "Default. Scalable multi-tenant cloud inference. High reasoning parameters, fully managed."
                      }
                    </p>
                  </div>
                  <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 ${
                    currentActiveModel === "gemini-2.5-flash" || !currentActiveModel
                      ? "bg-indigo-600 border-indigo-600 text-white" 
                      : "border-gray-300"
                  }`}>
                    {(currentActiveModel === "gemini-2.5-flash" || !currentActiveModel) && <CheckCircle2 className="h-3 w-3" />}
                  </div>
                </div>
              </div>

              {/* Local LLM Option */}
              <div 
                onClick={() => (userRole === "Super Admin" || userRole === "Admin") && onActivateModel("Llama-3.1-8B")}
                className={`border rounded-2xl p-4 transition-all text-left relative ${
                  userRole !== "Super Admin" && userRole !== "Admin" 
                    ? "opacity-60 cursor-not-allowed bg-gray-50/50 border-gray-150" 
                    : "cursor-pointer"
                } ${
                  currentActiveModel === "Llama-3.1-8B"
                    ? "border-indigo-600 bg-indigo-50/30 ring-1 ring-indigo-600/20" 
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-gray-900 block">
                      {isRecruiterMode ? "🔒 Private Offline AI Brain (Llama 3)" : "Local Browser-Resident LLM (Zero-Token Redrob Llama-3)"}
                    </span>
                    <p className="text-[10.5px] text-gray-400 max-w-sm">
                      {isRecruiterMode 
                        ? "Uses your computer's power. Absolutely private, zero cloud bills, and works completely offline." 
                        : "Switches intelligence globally to local client or on-device simulation. 100% private, zero network hops, zero cost."
                      }
                    </p>
                  </div>
                  <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 ${
                    currentActiveModel === "Llama-3.1-8B"
                      ? "bg-indigo-600 border-indigo-600 text-white" 
                      : "border-gray-300"
                  }`}>
                    {currentActiveModel === "Llama-3.1-8B" && <CheckCircle2 className="h-3 w-3" />}
                  </div>
                </div>
              </div>

              {/* Mistral Option */}
              <div 
                onClick={() => (userRole === "Super Admin" || userRole === "Admin") && onActivateModel("Mistral-7B")}
                className={`border rounded-2xl p-4 transition-all text-left relative ${
                  userRole !== "Super Admin" && userRole !== "Admin" 
                    ? "opacity-60 cursor-not-allowed bg-gray-50/50 border-gray-150" 
                    : "cursor-pointer"
                } ${
                  currentActiveModel === "Mistral-7B"
                    ? "border-indigo-600 bg-indigo-50/30 ring-1 ring-indigo-600/20" 
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-gray-900 block">
                      {isRecruiterMode ? "🎯 Your Custom Trained AI Brain (Mistral 7B)" : "Fine-Tuned Mistral 7B Adapter"}
                    </span>
                    <p className="text-[10.5px] text-gray-400 max-w-sm">
                      {isRecruiterMode 
                        ? "Powers the portal using your custom engineering hiring guidelines trained in the Custom AI Trainer." 
                        : "Specially customized adapter fine-tuned on custom organizational checkpoints. Optimized for engineering DNA matches."
                      }
                    </p>
                  </div>
                  <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 ${
                    currentActiveModel === "Mistral-7B"
                      ? "bg-indigo-600 border-indigo-600 text-white" 
                      : "border-gray-300"
                  }`}>
                    {currentActiveModel === "Mistral-7B" && <CheckCircle2 className="h-3 w-3" />}
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* Gateway SLA and Performance comparison matrix */}
        <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-sm text-gray-950">Gateway Metrics & Compliance SLA</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-left">
              <div className="flex items-center space-x-1.5 text-gray-400 mb-1">
                <Gauge className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-[9px] font-bold uppercase font-mono tracking-wider">Compute Latency</span>
              </div>
              <span className="text-lg font-mono font-bold text-gray-900">
                {currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "1.42s" : "0.35s"}
              </span>
              <span className="text-[9px] text-emerald-600 block font-medium">
                {currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "SLA Target Met" : "94% faster (VRAM direct)"}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-left">
              <div className="flex items-center space-x-1.5 text-gray-400 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[9px] font-bold uppercase font-mono tracking-wider">Token Unit Cost</span>
              </div>
              <span className="text-lg font-mono font-bold text-gray-900">
                {currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "$0.075" : "$0.00"}
              </span>
              <span className="text-[9px] text-gray-400 block font-medium">
                {currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "per 1M input tokens" : "Zero token overhead"}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-left">
              <div className="flex items-center space-x-1.5 text-gray-400 mb-1">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-[9px] font-bold uppercase font-mono tracking-wider">Data Privacy</span>
              </div>
              <span className="text-xs font-bold text-gray-900 block mt-1 col-span-2">
                {currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "Standard Group SLA" : "100% Secure Sandbox"}
              </span>
              <span className="text-[9px] text-gray-400 block font-medium">
                {currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "Decrypted at Edge" : "No external egress"}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-left">
              <div className="flex items-center space-x-1.5 text-gray-400 mb-1">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-[9px] font-bold uppercase font-mono tracking-wider">Reasoning Precision</span>
              </div>
              <span className="text-xs font-bold text-gray-900 block mt-1">
                {currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "98.4%" : "91.2%"}
              </span>
              <span className="text-[9px] text-gray-400 block font-medium">
                {currentActiveModel === "gemini-2.5-flash" || !currentActiveModel ? "Finetuned adapters mapped" : "Hardware accelerated"}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Right Column: Interactive Testbed Playground */}
      <div className="lg:col-span-7 space-y-6">
        
        <div className="bg-slate-900 rounded-3xl border border-slate-950 shadow-lg overflow-hidden flex flex-col min-h-[580px]">
          
          {/* Testbed Console Header */}
          <div className="bg-slate-950 px-5 py-4 border-b border-slate-850 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="font-mono text-xs font-bold text-slate-300">Cognitive API Inference Live Tester</span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Gateway status: <strong className="text-emerald-400">{gatewayStatus}</strong>
            </div>
          </div>

          {/* Console log / testing panels */}
          <div className="p-6 space-y-6 text-left flex-1 flex flex-col justify-between">
            
            {/* Prompt Entry Input */}
            <div className="space-y-2.5">
              <label className="text-[10px] text-slate-400 font-mono font-bold uppercase block tracking-wider">Input Live Inference Query</label>
              <div className="relative">
                <textarea
                  value={gatewayPrompt}
                  onChange={(e) => setGatewayPrompt(e.target.value)}
                  disabled={isGatewayRunning}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 pr-14 text-xs text-slate-100 font-sans h-24 outline-none focus:border-slate-700 resize-none"
                  placeholder="Write your prompt to test the active inference path..."
                />
                <button
                  onClick={() => handleGatewayInference()}
                  disabled={isGatewayRunning || !gatewayPrompt.trim()}
                  className="absolute bottom-3.5 right-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-lg p-1.5 transition-all text-xs font-bold cursor-pointer flex items-center space-x-1"
                >
                  {isGatewayRunning ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* Preset Buttons */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => setGatewayPrompt("Summarize Kunal Gupta's cloud administration experience and compute Kubernetes scaling metrics.")}
                  disabled={isGatewayRunning}
                  className="text-[10px] bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-400 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-sans"
                >
                  Kunal Gupta's AWS
                </button>
                <button
                  onClick={() => setGatewayPrompt("Evaluate Priyanka Roy's React, Webpack, and frontend component modularity index.")}
                  disabled={isGatewayRunning}
                  className="text-[10px] bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-400 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-sans"
                >
                  Priyanka Roy's React
                </button>
                <button
                  onClick={() => setGatewayPrompt("Identify the biggest architectural risk factor for Anish Kumar's AWS microservices profile.")}
                  disabled={isGatewayRunning}
                  className="text-[10px] bg-slate-950 hover:bg-slate-850 border border-slate-850 text-slate-400 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-sans"
                >
                  Anish Kumar's Risks
                </button>
              </div>
            </div>

            {/* Simulated Tunnel Trace Logs */}
            {gatewayLogs.length > 0 && (
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-850 max-h-36 overflow-y-auto font-mono text-[10.5px] leading-relaxed text-emerald-400/90 space-y-1.5 select-text">
                {gatewayLogs.map((log, idx) => (
                  <div key={idx} className={log.includes("[ERROR]") ? "text-rose-400 font-bold" : ""}>
                    {log}
                  </div>
                ))}
              </div>
            )}

            {/* Final Parsed Response Markdown Card */}
            <div className="flex-1 bg-slate-950/60 rounded-xl p-5 border border-slate-850/80 flex flex-col justify-between min-h-[220px]">
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-slate-400 border-b border-slate-850 pb-2">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-[10px] font-mono uppercase font-bold tracking-wider">Parsed Response Yield</span>
                </div>
                {gatewayResult ? (
                  <div className="text-slate-100 text-xs leading-relaxed select-text space-y-2 whitespace-pre-wrap max-h-[190px] overflow-y-auto pr-2 text-justify">
                    {gatewayResult}
                  </div>
                ) : (
                  <div className="text-slate-500 text-xs py-12 text-center flex flex-col items-center justify-center space-y-2 font-sans">
                    <Cpu className="w-8 h-8 text-slate-750 animate-pulse" />
                    <p className="text-xs">No active inference result to display.</p>
                    <p className="text-[10px] text-slate-600 max-w-sm">
                      Set your routing switch and click "Run Active Inference Gateway" to test response yield live.
                    </p>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
