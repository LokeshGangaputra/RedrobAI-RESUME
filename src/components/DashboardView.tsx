import React from "react";
import { 
  Users, 
  Award, 
  TrendingUp, 
  Sparkles, 
  Search, 
  Compass, 
  Activity, 
  ArrowUpRight, 
  Database, 
  Sparkle
} from "lucide-react";
import { Candidate } from "../types";

interface DashboardViewProps {
  candidates: Candidate[];
  onSelectCandidate: (candidate: Candidate) => void;
  onNavigateToTab: (tabId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ 
  candidates, 
  onSelectCandidate,
  onNavigateToTab 
}) => {
  const [dbStatus, setDbStatus] = React.useState<{
    total: number;
    cached: number;
    computing: boolean;
    percent: number;
  }>({
    total: candidates.length,
    cached: candidates.length,
    computing: false,
    percent: 100
  });
  const [isSyncing, setIsSyncing] = React.useState(false);

  const fetchDbStatus = async () => {
    try {
      const res = await fetch("/api/embeddings/status");
      if (res.ok) {
        const data = await res.json();
        setDbStatus(data);
      }
    } catch (err) {
      console.error("Failed to fetch database status", err);
    }
  };

  React.useEffect(() => {
    fetchDbStatus();
  }, [candidates]);

  // Poll database status if computing
  React.useEffect(() => {
    if (!dbStatus.computing) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/embeddings/status");
        if (res.ok) {
          const data = await res.json();
          setDbStatus(data);
          if (!data.computing) {
            clearInterval(interval);
          }
        }
      } catch (err) {
        console.error("Error polling database status:", err);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [dbStatus.computing]);

  const handleComputeEmbeddings = async () => {
    if (dbStatus.computing || isSyncing) return;
    setIsSyncing(true);
    try {
      const res = await fetch("/api/embeddings/compute", { method: "POST" });
      if (res.ok) {
        await fetchDbStatus();
      }
    } catch (err) {
      console.error("Failed to compute database embeddings", err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Compute stats metrics
  const totalInIndex = candidates.length;
  const avgExp = totalInIndex > 0 ? (candidates.reduce((sum, c) => sum + (c.profile?.years_of_experience || 0), 0) / totalInIndex).toFixed(1) : "0";
  const hiddenGemsCount = candidates.filter(c => c.hiddenGemScore >= 75).length;
  const avgRecruitability = totalInIndex > 0 ? Math.round(candidates.reduce((sum, c) => sum + c.recruitabilityIndex, 0) / totalInIndex) : 0;

  return (
    <div className="w-full max-w-7xl mx-auto relative space-y-6">
      
      {/* 1. Hero Banner */}
      <section className="relative rounded-3xl bg-hero shadow-glow overflow-hidden px-8 py-10 text-white min-h-[220px] flex flex-col justify-center select-none">
        
        {/* Subtle grid pattern overlay */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-6"
          style={{
            backgroundImage: "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "32px 32px"
          }}
        ></div>

        {/* Ambient glow orbs */}
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary-glow/20 blur-[120px] pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-accent/15 blur-[100px] pointer-events-none"></div>

        <div className="relative z-10 max-w-2xl space-y-4 text-left">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center space-x-2 rounded-full bg-white/10 px-3.5 py-1.5 border border-white/10 backdrop-blur-md">
            <Sparkle className="h-3.5 w-3.5 text-accent animate-spin-slow" />
            <span className="eyebrow-label text-[9px] text-accent tracking-widest font-mono">
              TALENT INTELLIGENCE PLATFORM
            </span>
          </div>

          <h1 className="font-display text-2xl md:text-3.5xl lg:text-4.5xl font-extrabold tracking-tight leading-none text-white">
            Redrob <span className="text-accent">Talent</span> <span className="text-primary-glow">DNA</span>
          </h1>

          <p className="text-xs md:text-sm text-white/80 leading-relaxed font-sans max-w-xl">
            Analyze professional profiles and compute robust indices mapping skill assessments, GitHub activity, notice velocities, and expected LPA salaries from our challenge datasets.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button 
              onClick={() => onNavigateToTab("Candidates")}
              className="group rounded-xl bg-gradient-primary px-5 py-3 text-xs font-bold text-white shadow-glow hover:translate-y-[-1px] transition-all duration-200 cursor-pointer flex items-center space-x-1.5"
            >
              <span>Explore Talent Roster</span>
              <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
            <button 
              onClick={() => onNavigateToTab("Copilot")}
              className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white px-5 py-3 text-xs font-bold backdrop-blur-md transition-all cursor-pointer"
            >
              Ask AI Copilot
            </button>
          </div>
        </div>
      </section>

      {/* 2. Command Hub */}
      <section className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
        
        {/* Left card: Search & shortcuts */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4.5 text-left transition-all">
          <div className="space-y-1">
            <h3 className="font-display text-sm font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              Interactive Command Hub & Talent Search
            </h3>
            <p className="text-xs text-foreground/50">
              Search candidate profiles, skills, departments, jobs, salaries, and configure system preferences instantly.
            </p>
          </div>

          <div className="relative w-full">
            <input
              type="text"
              readOnly
              onClick={() => {
                const event = new CustomEvent("open-command-center", { detail: { query: "" } });
                window.dispatchEvent(event);
              }}
              placeholder="Search talent profiles, skills, salaries, or pages..."
              className="w-full bg-foreground/3 border border-border rounded-full pl-11 pr-24 py-3.5 text-xs text-foreground placeholder-foreground/30 focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all cursor-pointer"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2">
              <Search className="h-4.5 w-4.5 text-primary" />
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-1 bg-card border border-border px-2 py-0.5 rounded-lg text-[9px] font-bold text-foreground/50 select-none">
              <span>⌘K</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <span className="eyebrow-label text-[9px] text-foreground/40 mr-1 font-mono">Popular Filters:</span>
            {[
              { label: "React Developers", query: "React" },
              { label: "Python Specialists", query: "Python" },
              { label: "Go Engineers", query: "Go" },
              { label: "Frontend", query: "Frontend" },
              { label: "Backend", query: "Backend" },
              { label: "Salary Ranges", query: "Salary" }
            ].map((chip) => (
              <button
                key={chip.label}
                onClick={() => {
                  const event = new CustomEvent("open-command-center", { detail: { query: chip.query } });
                  window.dispatchEvent(event);
                }}
                className="px-3 py-1.5 rounded-xl bg-foreground/3 hover:bg-gradient-primary hover:text-white border border-border text-[11px] font-bold text-foreground/70 transition-all duration-200 cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right card: Database status */}
        <div className="rounded-2xl border border-border bg-gradient-to-tr from-primary/5 to-accent/5 p-6 shadow-sm flex flex-col justify-between text-left space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/25 text-primary shrink-0">
                <Database className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="eyebrow-label text-[8.5px] text-foreground/50 font-mono leading-none">Database Status</p>
                {dbStatus.computing ? (
                  <p className="text-xs font-extrabold text-amber-500 mt-0.5 tracking-wider animate-pulse">INDEXING...</p>
                ) : dbStatus.percent < 100 ? (
                  <p className="text-xs font-extrabold text-amber-400 mt-0.5 tracking-wider">OUT OF SYNC</p>
                ) : (
                  <p className="text-xs font-extrabold text-success mt-0.5 tracking-wider">INDEX LIVE</p>
                )}
              </div>
            </div>
            {(dbStatus.percent < 100 || dbStatus.computing) && (
              <button
                onClick={handleComputeEmbeddings}
                disabled={dbStatus.computing || isSyncing}
                className="text-[9px] font-extrabold px-2.5 py-1.5 rounded-lg border border-primary/20 text-primary bg-primary/5 hover:bg-primary/10 disabled:opacity-50 transition-all cursor-pointer"
              >
                {dbStatus.computing ? "Indexing..." : "Sync Database"}
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="h-1.5 w-full bg-foreground/5 rounded-full overflow-hidden">
              <div 
                className={`bg-gradient-primary h-full rounded-full transition-all duration-500 ${dbStatus.computing ? 'animate-pulse' : ''}`}
                style={{ width: `${dbStatus.percent}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-foreground/50 leading-relaxed flex items-center justify-between">
              <span>Vectorized: {dbStatus.cached} / {dbStatus.total} profiles ({dbStatus.percent}%)</span>
              {!dbStatus.computing && dbStatus.percent === 100 && (
                <span className="text-[9px] text-success font-semibold">100% Synced</span>
              )}
            </p>
          </div>
        </div>
      </section>


      {/* 4. Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 select-none">
        
        {/* Card 1: Candidates */}
        <div className="group relative rounded-2xl border border-border bg-card p-6 shadow-sm flex items-center justify-between overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 text-left">
          <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-primary/10 blur-xl pointer-events-none"></div>
          <div className="space-y-2">
            <p className="eyebrow-label text-[9px] text-foreground/40 font-mono">CANDIDATE POOL</p>
            <div className="flex items-baseline space-x-1.5">
              <span className="font-display text-3xl font-extrabold text-foreground">{totalInIndex}</span>
              <span className="text-xs font-bold text-foreground/50 font-mono">profiles</span>
            </div>
            <p className="text-[10px] text-success font-semibold flex items-center">
              <span>Stable professional history</span>
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-primary/5 text-primary flex items-center justify-center ring-4 ring-primary/10 border border-primary/20 shrink-0 ml-3">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Card 2: Average Experience */}
        <div className="group relative rounded-2xl border border-border bg-card p-6 shadow-sm flex items-center justify-between overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 text-left">
          <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-accent/10 blur-xl pointer-events-none"></div>
          <div className="space-y-2">
            <p className="eyebrow-label text-[9px] text-foreground/40 font-mono">EXPERIENCE LEVEL</p>
            <div className="flex items-baseline space-x-1.5">
              <span className="font-display text-3xl font-extrabold text-foreground">{avgExp}</span>
              <span className="text-xs font-bold text-foreground/50 font-mono">yrs avg</span>
            </div>
            <p className="text-[10px] text-success font-semibold flex items-center">
              <span>Highly tenure-stable base</span>
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-accent/5 text-accent flex items-center justify-center ring-4 ring-accent/10 border border-accent/20 shrink-0 ml-3">
            <Award className="h-5 w-5" />
          </div>
        </div>

        {/* Card 3: Suitability Ratio */}
        <div className="group relative rounded-2xl border border-border bg-card p-6 shadow-sm flex items-center justify-between overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 text-left">
          <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-success/10 blur-xl pointer-events-none"></div>
          <div className="space-y-2">
            <p className="eyebrow-label text-[9px] text-foreground/40 font-mono">SUITABILITY RATIO</p>
            <div className="flex items-baseline space-x-1.5">
              <span className="font-display text-3xl font-extrabold text-foreground">{hiddenGemsCount}</span>
              <span className="text-xs font-bold text-foreground/50 font-mono">gems found</span>
            </div>
            <p className="text-[10px] text-success font-semibold flex items-center">
              <span>Matching &gt;75% skill target</span>
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-success/5 text-success flex items-center justify-center ring-4 ring-success/10 border border-success/20 shrink-0 ml-3">
            <Sparkles className="h-5 w-5" />
          </div>
        </div>

        {/* Card 4: Intelligence Index */}
        <div className="group relative rounded-2xl border border-border bg-card p-6 shadow-sm flex items-center justify-between overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 text-left">
          <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-primary-glow/10 blur-xl pointer-events-none"></div>
          <div className="space-y-2">
            <p className="eyebrow-label text-[9px] text-foreground/40 font-mono">INTELLIGENCE INDEX</p>
            <div className="flex items-baseline space-x-1.5">
              <span className="font-display text-3xl font-extrabold text-foreground">{avgRecruitability}</span>
              <span className="text-xs font-bold text-foreground/50 font-mono">% fit</span>
            </div>
            <p className="text-[10px] text-success font-semibold flex items-center">
              <span>LLM suitability rating</span>
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-primary-glow/5 text-primary-glow flex items-center justify-center ring-4 ring-primary-glow/10 border border-primary-glow/20 shrink-0 ml-3">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

      </section>

      {/* Stats grid footer updated ticker */}
      <div className="flex items-center space-x-1.5 justify-end px-2 text-[10px] font-bold text-foreground/40">
        <Activity className="h-3.5 w-3.5 text-success animate-pulse" />
        <span>Updated just now</span>
      </div>

    </div>
  );
};
