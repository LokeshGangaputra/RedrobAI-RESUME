import React from "react";
import { 
  Brain, 
  Database, 
  User, 
  Sun, 
  Moon, 
  Monitor, 
  Maximize2, 
  Minimize2,
  AlignJustify,
  Search
} from "lucide-react";
import { useThemeAndDensity } from "../context/ThemeAndDensityContext";

interface HeaderProps {
  activeTab: string;
  currentUser?: {
    name: string;
    email: string;
    role: string;
  } | null;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, currentUser }) => {
  const { theme, resolvedTheme, density, setTheme, setDensity } = useThemeAndDensity();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-app-bg/75 backdrop-blur-xl transition-all duration-200">
      <div className="flex h-16 items-center justify-between px-6 lg:px-10">
        
        {/* Left Side: Page Title or Mobile Logo */}
        <div className="flex items-center space-x-3.5">
          <div className="lg:hidden flex items-center space-x-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-grad shadow-glow shrink-0">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-display text-sm font-extrabold tracking-tight text-foreground">
                Redrob <span className="text-accent">Talent</span> <span className="text-primary-glow">DNA</span>
              </span>
            </div>
          </div>
          <div className="hidden lg:flex items-center space-x-2.5">
            <span className="font-mono text-[9px] text-foreground/40 uppercase tracking-widest font-semibold">
              WORKSPACE
            </span>
            <span className="text-foreground/20 font-light text-sm">/</span>
            <span className="font-display text-sm font-extrabold tracking-tight text-foreground">
              {activeTab === "Dashboard" ? "Dashboard Overview" : activeTab}
            </span>
          </div>
        </div>

        {/* Live Status Pill */}
        <div className="hidden md:flex items-center space-x-2 bg-success/10 px-3.5 py-1.5 rounded-full border border-success/20">
          <span className="h-2 w-2 rounded-full bg-success animate-pulse shrink-0"></span>
          <span className="text-[10px] font-bold text-success uppercase tracking-wider font-mono">
            STATUS: ONLINE
          </span>
        </div>

        {/* Action Controls & Info */}
        <div className="flex items-center space-x-4 lg:space-x-5">
          
          {/* Search Pill with ⌘K kbd */}
          <button
            onClick={() => {
              const event = new CustomEvent("open-command-center", { detail: { query: "" } });
              window.dispatchEvent(event);
            }}
            title="Search (⌘K)"
            className="flex items-center space-x-2 bg-foreground/5 hover:bg-foreground/10 border border-border rounded-xl px-3.5 py-2 text-foreground/60 text-xs font-semibold transition-all cursor-pointer select-none"
          >
            <Search className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">Search...</span>
          </button>

          {/* Theme Switch - Text Only */}
          <div className="flex items-center bg-foreground/5 p-0.5 rounded-xl border border-border">
            <button
              onClick={() => setTheme("light")}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-lg transition-all tracking-wider ${
                resolvedTheme === "light" 
                  ? "bg-card text-indigo-650 shadow-sm border border-border/40" 
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              Light
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`px-2.5 py-1 text-[10px] font-mono font-bold uppercase rounded-lg transition-all tracking-wider ${
                resolvedTheme === "dark" 
                  ? "bg-card text-indigo-400 shadow-sm border border-border/40" 
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              Dark
            </button>
          </div>

          {/* Density Segmented Control */}
          <div className="hidden lg:flex items-center bg-foreground/5 p-0.5 rounded-xl border border-border">
            <button
              onClick={() => setDensity("compact")}
              title="Compact Mode"
              className={`p-1.5 rounded-lg transition-all flex items-center space-x-1 ${
                density === "compact" 
                  ? "bg-card text-primary shadow-sm border border-border" 
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span className="text-[9px] font-bold uppercase font-mono px-0.5">Compact</span>
            </button>
            <button
              onClick={() => setDensity("default")}
              title="Default Mode"
              className={`p-1.5 rounded-lg transition-all flex items-center space-x-1 ${
                density === "default" 
                  ? "bg-card text-primary shadow-sm border border-border" 
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              <AlignJustify className="h-3.5 w-3.5" />
              <span className="text-[9px] font-bold uppercase font-mono px-0.5">Default</span>
            </button>
            <button
              onClick={() => setDensity("comfortable")}
              title="Relaxed Mode"
              className={`p-1.5 rounded-lg transition-all flex items-center space-x-1 ${
                density === "comfortable" 
                  ? "bg-card text-primary shadow-sm border border-border" 
                  : "text-foreground/50 hover:text-foreground"
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="text-[9px] font-bold uppercase font-mono px-0.5">Relaxed</span>
            </button>
          </div>

          {/* User Chip with text only */}
          <div className="text-right">
            <p className="text-xs font-bold text-foreground leading-tight">
              {currentUser?.name || "Gopal Rao"}
            </p>
            <p className="font-mono text-[9px] text-foreground/60 leading-none">
              {currentUser?.role || "Super Admin"}
            </p>
          </div>

        </div>
      </div>
    </header>
  );
};
