import React, { useState } from "react";
import { 
  LayoutDashboard, 
  Users, 
  Sparkles, 
  MessageSquareShare, 
  TrendingUp, 
  FileText, 
  GitFork, 
  Cpu,
  Building2,
  ShieldCheck,
  LogOut,
  Sliders,
  Menu,
  X,
  Trophy,
  Brain,
  FileCheck,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Candidate, JobDescription } from "../types";
import { CommandPalette } from "./enterprise/CommandPalette";
import { useThemeAndDensity } from "../context/ThemeAndDensityContext";

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: string;
  onLogout: () => void;
  candidates: Candidate[];
  jobs: JobDescription[];
  onSelectCandidate: (candidate: Candidate) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ 
  activeTab, 
  setActiveTab, 
  userRole, 
  onLogout,
  candidates,
  jobs,
  onSelectCandidate
}) => {
  const { resolvedTheme } = useThemeAndDensity();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isDark = resolvedTheme === "dark";

  const tabs = [
    { id: "Candidates", label: "Talent Roster", icon: Users },
    { id: "Dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "Jobs", label: "Job Postings", icon: FileText },
    { id: "ResumeChecker", label: "Resume Checker", icon: FileCheck },
    { id: "Boardroom", label: "AI Interview Panel", icon: MessageSquareShare },
    { id: "Simulator", label: "Outcome Simulator", icon: TrendingUp },
    { id: "HiddenGems", label: "Hidden Gems", icon: Sparkles },
    { id: "Copilot", label: "AI Copilot", icon: Cpu },
    { id: "KnowledgeGraph", label: "Skill Graph", icon: GitFork },
    { id: "Analytics", label: "Analytics", icon: Sliders },
    { id: "Rank", label: "Rank & Export", icon: Trophy },
    { id: "ModelLab", label: "AI Model Lab", icon: Brain },
    { id: "Organization", label: "Organization", icon: Building2 },
    { id: "AdminPortal", label: "Admin Console", icon: ShieldCheck }
  ];

  return (
    <>
      <CommandPalette 
        candidates={candidates}
        jobs={jobs}
        onSelectCandidate={onSelectCandidate}
        onNavigateToTab={setActiveTab}
        hideTrigger={true}
      />
      {/* Mobile Top Navigation bar with Menu toggle */}
      <div className={`lg:hidden flex items-center justify-between w-full px-6 py-4 border-b shrink-0 select-none ${
        isDark ? "bg-slate-950 border-white/10 text-white" : "bg-white border-slate-200 text-slate-800"
      }`}>
        <div className="flex items-center space-x-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-grad shadow-glow">
            <Brain className="h-4.5 w-4.5 text-white" />
          </div>
          <span className={`font-display text-sm font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
            Redrob <span className="text-accent">Talent</span> <span className="text-primary-glow">DNA</span>
          </span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
            isDark ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          <Menu className="h-5.5 w-5.5" />
        </button>
      </div>

      {/* Mobile Drawer Navigation Panel */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>

          {/* Drawer content */}
          <div className={`relative flex w-full max-w-xs flex-col p-6 shadow-2xl animate-fade-in border-r select-none ${
            isDark ? "bg-slate-950 text-white border-white/10" : "bg-white text-slate-800 border-slate-200"
          }`}>
            <div className={`flex items-center justify-between pb-6 border-b mb-4 ${isDark ? "border-white/10" : "border-slate-200"}`}>
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-grad">
                  <Brain className="h-4.5 w-4.5 text-white" />
                </div>
                <span className={`font-display text-sm font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                  Redrob <span className="text-accent">Talent</span> <span className="text-primary-glow">DNA</span>
                </span>
              </div>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  isDark ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable list of tabs */}
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-left text-xs font-bold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-primary-grad text-white shadow-glow font-extrabold"
                        : isDark
                          ? "text-white/60 hover:bg-white/5 hover:text-white"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? "text-white" : isDark ? "text-white/60" : "text-slate-500"}`} />
                      <span className="tracking-tight text-xs">{tab.label}</span>
                    </div>
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_oklch(0.78_0.16_75)] shrink-0"></span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Footer destructive logout */}
            <div className={`pt-4 border-t mt-auto ${isDark ? "border-white/10" : "border-slate-200"}`}>
              <button
                onClick={() => {
                  onLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center space-x-3 rounded-xl px-4 py-3 text-left text-xs font-bold text-red-500 hover:bg-red-500/10 transition duration-200 cursor-pointer"
              >
                <LogOut className="h-4.5 w-4.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sticky Sidebar Panel */}
      <aside className={`hidden lg:flex flex-col border-r transition-all duration-300 relative shrink-0 ${
        isCollapsed ? "w-20" : "w-[260px]"
      } h-screen sticky top-0 left-0 justify-between select-none z-30 ${
        isDark 
          ? "bg-slate-950 border-white/5 text-white" 
          : "bg-white border-slate-200/80 text-slate-800"
      }`}>

        {/* Top Header Row with identical height & bottom border line to match the Main Header */}
        <div className={`flex h-16 items-center px-5 border-b shrink-0 ${
          isDark ? "border-white/5" : "border-slate-200/80"
        } ${isCollapsed ? "justify-center" : "justify-between"}`}>
          {!isCollapsed ? (
            <>
              <div className="flex items-center space-x-3 min-w-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-grad shadow-glow shrink-0">
                  <Brain className="h-4.5 w-4.5 text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-extrabold tracking-tight truncate leading-tight">
                    <span className={isDark ? "text-white" : "text-slate-900"}>Redrob</span>{" "}
                    <span className="text-accent">Talent</span>{" "}
                    <span className="text-primary-glow">DNA</span>
                  </h2>
                  <p className={`font-mono text-[8.5px] uppercase tracking-widest leading-none ${isDark ? "text-white/40" : "text-slate-400"}`}>
                    INTELLIGENCE
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCollapsed(true)}
                className={`p-1.5 rounded-lg transition-colors shrink-0 ml-1 cursor-pointer ${
                  isDark ? "text-white/60 hover:bg-white/10 hover:text-white" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
                title="Collapse Sidebar"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsCollapsed(false)}
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all cursor-pointer shadow-sm border ${
                isDark 
                  ? "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white" 
                  : "bg-slate-100/50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
              title="Expand Sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Dynamic Sidebar Content Section */}
        <div className={`p-4 flex flex-col space-y-6 w-full flex-1 ${isCollapsed ? "overflow-visible" : "overflow-hidden"}`}>

          {/* 14 Navigation items list */}
          <div className={`flex flex-col gap-1 flex-1 ${isCollapsed ? "overflow-visible" : "overflow-y-auto pr-1"}`}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group relative flex items-center rounded-xl transition-all duration-200 shrink-0 cursor-pointer ${
                    isCollapsed 
                      ? "justify-center p-3" 
                      : "space-x-3 px-4 py-2.5 text-left text-xs font-bold justify-between"
                  } ${
                    isActive
                      ? "bg-primary-grad text-white shadow-glow"
                      : isDark
                        ? "text-white/60 hover:bg-white/5 hover:text-white"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Icon className={`h-4.5 w-4.5 shrink-0 ${
                      isActive 
                        ? "text-white" 
                        : isDark 
                          ? "text-white/60" 
                          : "text-slate-500"
                    }`} />
                    {!isCollapsed && <span className="tracking-tight text-xs truncate">{tab.label}</span>}
                  </div>
                  {!isCollapsed && isActive && (
                    <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_oklch(0.78_0.16_75)] shrink-0"></span>
                  )}
                  {isCollapsed && (
                    <div className={`absolute left-16 top-1/2 -translate-y-1/2 ml-2 px-3.5 py-2.5 text-xs font-bold rounded-xl shadow-xl border opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 pointer-events-none transition-all duration-200 whitespace-nowrap z-50 flex items-center space-x-2 ${
                      isDark 
                        ? "bg-slate-900 text-white border-white/10 shadow-black/40" 
                        : "bg-white text-slate-900 border-slate-200 shadow-slate-300/30"
                    }`}>
                      <span className="font-sans text-xs tracking-tight">{tab.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-accent"></span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer with Sign Out action */}
        <div className={`p-4 pt-4 border-t shrink-0 ${isDark ? "border-white/10" : "border-slate-200"}`}>
          <button
            onClick={onLogout}
            title={isCollapsed ? "Sign Out" : undefined}
            className={`w-full flex items-center rounded-xl text-red-500 hover:bg-red-500/10 transition-colors duration-200 cursor-pointer ${
              isCollapsed ? "justify-center p-3" : "space-x-3 px-4 py-2.5 text-left text-xs font-bold"
            }`}
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            {!isCollapsed && <span className="font-sans">Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};
