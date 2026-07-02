import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  Sparkles, 
  Users, 
  FileText, 
  Sliders, 
  X, 
  Keyboard 
} from "lucide-react";
import { Candidate, JobDescription } from "../../types.ts";
import { useSearch } from "../../context/SearchContext";

interface CommandPaletteProps {
  candidates: Candidate[];
  jobs: JobDescription[];
  onSelectCandidate: (candidate: Candidate) => void;
  onNavigateToTab: (tabId: string) => void;
  hideTrigger?: boolean;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  candidates,
  jobs,
  onSelectCandidate,
  onNavigateToTab,
  hideTrigger = false
}) => {
  const { query, setQuery, isOpen, setIsOpen } = useSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut listener (Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(!isOpen);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Programmatic event listener to open command center with query
  useEffect(() => {
    const handleOpenEvent = (e: Event) => {
      const customEvt = e as CustomEvent<{ query?: string }>;
      setIsOpen(true);
      if (customEvt && customEvt.detail && typeof customEvt.detail.query === "string") {
        setQuery(customEvt.detail.query);
      }
    };
    window.addEventListener("open-command-center" as any, handleOpenEvent);
    return () => window.removeEventListener("open-command-center" as any, handleOpenEvent);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          // Move cursor to end of input if query is present
          const val = inputRef.current.value;
          inputRef.current.value = "";
          inputRef.current.value = val;
        }
      }, 50);
    }
  }, [isOpen]);

  const handleSelectAction = (action: () => void) => {
    action();
    setIsOpen(false);
    setQuery("");
  };

  // Compile search indexes
  const searchResults = (() => {
    if (!query) return [];

    const searchTokens = query.toLowerCase().split(/\s+/).filter(t => t.length > 0);
    if (searchTokens.length === 0) return [];

    // Helper to stem and normalize tokens (e.g. "salaries" -> "salary", "jobs" -> "job", "settings" -> "setting")
    const normalizeToken = (token: string): string => {
      let t = token.toLowerCase().trim();
      if (t.endsWith("ies")) {
        t = t.slice(0, -3) + "y";
      } else if (t.endsWith("s") && !t.endsWith("ss") && t.length > 3) {
        t = t.slice(0, -1);
      }
      return t;
    };

    const matchedCandidates = candidates
      .filter(c => {
        return searchTokens.every(token => {
          const normToken = normalizeToken(token);
          
          // Category/Synonym triggers
          if (["candidate", "talent", "roster", "cv", "resume", "applicant"].includes(normToken)) {
            return true;
          }
          if (["salary", "salaries", "pay", "compensation", "lpa"].includes(normToken)) {
            return true;
          }

          const nameMatch = c.name.toLowerCase().includes(token) || c.name.toLowerCase().includes(normToken);
          const titleMatch = c.title.toLowerCase().includes(token) || c.title.toLowerCase().includes(normToken);
          const skillMatch = c.skills.some((s: string) => s.toLowerCase().includes(token) || s.toLowerCase().includes(normToken));
          const bioMatch = c.bio.toLowerCase().includes(token) || c.bio.toLowerCase().includes(normToken);
          const educationMatch = c.education.toLowerCase().includes(token) || c.education.toLowerCase().includes(normToken);
          const domainMatch = c.domain.toLowerCase().includes(token) || c.domain.toLowerCase().includes(normToken);
          
          return nameMatch || titleMatch || skillMatch || bioMatch || educationMatch || domainMatch;
        });
      })
      .map(c => {
        let score = 0;
        const lowerName = c.name.toLowerCase();
        const lowerTitle = c.title.toLowerCase();
        const cleanQuery = query.toLowerCase().trim();

        if (lowerName === cleanQuery) {
          score += 500;
        } else if (lowerTitle === cleanQuery) {
          score += 400;
        } else {
          searchTokens.forEach((tok) => {
            const wordsName = lowerName.split(/\s+/);
            const wordsTitle = lowerTitle.split(/\s+/);
            if (wordsName.includes(tok)) {
              score += 100;
            }
            if (wordsTitle.includes(tok)) {
              score += 80;
            }
          });
          if (lowerName.includes(cleanQuery)) {
            score += 50;
          }
          if (lowerTitle.includes(cleanQuery)) {
            score += 40;
          }
        }
        return { c, score };
      })
      .sort((a, b) => b.score - a.score)
      .map(item => item.c)
      .slice(0, 4)
      .map(c => {
        const isSalarySearch = searchTokens.some(t => ["salary", "salaries", "pay", "lpa"].includes(normalizeToken(t)));
        let label = `${c.name} • ${c.title}`;
        if (isSalarySearch && c.redrob_signals?.expected_salary_range_inr_lpa) {
          const sal = c.redrob_signals.expected_salary_range_inr_lpa;
          label += ` (Expected: ${sal.min}-${sal.max} LPA)`;
        }
        return {
          id: c.id,
          category: "Candidates" as const,
          label: label,
          icon: Users,
          action: () => {
            onSelectCandidate(c);
            onNavigateToTab("Candidates");
          }
        };
      });

    const matchedJobs = jobs
      .filter(j => {
        return searchTokens.every(token => {
          const normToken = normalizeToken(token);
          
          // Category/Synonym triggers
          if (["job", "posting", "career", "position", "opening"].includes(normToken)) {
            return true;
          }
          if (["salary", "salaries", "pay", "compensation", "lpa"].includes(normToken)) {
            return true;
          }

          const titleMatch = j.title.toLowerCase().includes(token) || j.title.toLowerCase().includes(normToken);
          const deptMatch = j.department.toLowerCase().includes(token) || j.department.toLowerCase().includes(normToken);
          const levelMatch = j.level.toLowerCase().includes(token) || j.level.toLowerCase().includes(normToken);
          const domainMatch = j.domain.toLowerCase().includes(token) || j.domain.toLowerCase().includes(normToken);
          const skillsMatch = j.skillsAndTech.some((s: string) => s.toLowerCase().includes(token) || s.toLowerCase().includes(normToken));
          const descMatch = j.description.toLowerCase().includes(token) || j.description.toLowerCase().includes(normToken);
          
          return titleMatch || deptMatch || levelMatch || domainMatch || skillsMatch || descMatch;
        });
      })
      .map(j => {
        let score = 0;
        const lowerTitle = j.title.toLowerCase();
        const cleanQuery = query.toLowerCase().trim();

        if (lowerTitle === cleanQuery) {
          score += 500;
        } else {
          searchTokens.forEach((tok) => {
            const wordsTitle = lowerTitle.split(/\s+/);
            if (wordsTitle.includes(tok)) {
              score += 100;
            }
          });
          if (lowerTitle.includes(cleanQuery)) {
            score += 50;
          }
        }
        return { j, score };
      })
      .sort((a, b) => b.score - a.score)
      .map(item => item.j)
      .slice(0, 3)
      .map(j => ({
        id: j.id,
        category: "Jobs" as const,
        label: `${j.title} (${j.level}) • ${j.department}`,
        icon: FileText,
        action: () => {
          onNavigateToTab("Jobs");
        }
      }));

    const systemPages = [
      { id: "p1", name: "Recruiter Boardroom Debate Simulator", tab: "Boardroom", keywords: "debate, chief, ceo, feedback, boardroom, interview, panel, ai interview, comments" },
      { id: "p2", name: "Impact Simulator Forecast Mode", tab: "Simulator", keywords: "productivity, revenue, business value, simulate, simulator, forecast, projection, prediction, future" },
      { id: "p3", name: "Platform Preference Settings (Theme, model, prompts)", tab: "Settings", keywords: "appearance, password, security, api key, gemini, settings, preference, preferences, config, setup, page settings, dark mode, light mode" },
      { id: "p4", name: "Advanced Market Intelligence Charts", tab: "Analytics", keywords: "salary, salaries, market, competitor, cost, attrition, pay, compensation, charts, analytics, intelligence, graphs" },
      { id: "p5", name: "Multi-Tenant Workspace Switching & Billing", tab: "Organization", keywords: "members, invoice, plan, price, organization, tenant, workspace, switching, billing, team, plan" },
      { id: "p6", name: "Audit Logs & Admin Policy Console", tab: "AdminPortal", keywords: "ban, suspend, logs, security, load, audit, admin, console, portal, policy, system" },
      { id: "p7", name: "AI Model Lab & Active Configuration", tab: "ModelLab", keywords: "model, models, train, training, compress, gateway, active, lab, weights, llama, mistral" }
    ];

    const matchedPages = systemPages
      .filter(p => {
        return searchTokens.every(token => {
          const normToken = normalizeToken(token);
          
          const nameMatch = p.name.toLowerCase().includes(token) || p.name.toLowerCase().includes(normToken);
          const keywordsMatch = p.keywords.toLowerCase().includes(token) || p.keywords.toLowerCase().includes(normToken);
          const tabMatch = p.tab.toLowerCase().includes(token) || p.tab.toLowerCase().includes(normToken);
          
          // Synonym matching for page terms
          const isPageSearch = ["page", "view", "tab", "screen", "panel", "navigation", "nav"].includes(normToken);
          const isSettingsSearch = ["setting", "preference", "config", "control"].includes(normToken) && p.tab === "Settings";
          const isSalarySearch = ["salary", "salaries", "pay", "compensation", "cost"].includes(normToken) && p.tab === "Analytics";
          
          return nameMatch || keywordsMatch || tabMatch || isSettingsSearch || isSalarySearch || (isPageSearch && p.keywords.includes("page"));
        });
      })
      .map(p => ({
        id: p.id,
        category: "Navigation Controls" as const,
        label: p.name,
        icon: Sliders,
        action: () => {
          onNavigateToTab(p.tab);
        }
      }));

    return [...matchedCandidates, ...matchedJobs, ...matchedPages];
  })();

  const handleOutsideClick = (e: React.MouseEvent) => {
    if (overlayRef.current && e.target === overlayRef.current) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Short quick-bar helper indicator in the sidebar or top bar */}
      {!hideTrigger && (
        <button
          onClick={() => setIsOpen(true)}
          className="hidden md:flex items-center space-x-2 border border-app-border bg-app-secondary-bg/50 hover:bg-app-secondary-bg rounded-2xl px-3.5 py-2.5 text-app-text-secondary text-[11px] font-medium w-full text-left transition-all cursor-pointer select-none"
        >
          <Search className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
          <span>Search command hub...</span>
        </button>
      )}

      {/* OVERLAY COMMAND PANEL */}
      {isOpen && (
        <div 
          ref={overlayRef}
          onClick={handleOutsideClick}
          className="fixed inset-0 z-[999] bg-slate-900/35 backdrop-blur-xl flex items-start justify-center pt-20 px-4"
        >
          <div className="w-full max-w-3xl bg-app-card border border-app-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-in">
            
            {/* Input bar */}
            <div className="flex items-center border-b border-app-border p-5 relative bg-app-card">
              <Search className="h-5.5 w-5.5 text-primary mr-3.5 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type to search candidates, skills, page settings, salaries..."
                className="w-full text-base bg-transparent focus:outline-none text-app-text-primary placeholder-app-text-secondary/40 font-sans"
              />
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-app-secondary-bg text-app-text-secondary hover:text-app-text-primary transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Results pane */}
            <div className="max-h-[460px] overflow-y-auto p-3.5 bg-app-card">
              {!query ? (
                <div className="p-6 text-center space-y-4.5">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto border border-primary/20">
                    <Sparkles className="h-6 w-6 animate-pulse" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-primary uppercase font-mono tracking-wider block">Sandbox Command Center</span>
                    <p className="text-xs text-app-text-secondary leading-relaxed max-w-lg mx-auto text-center">
                      Launch queries across the Redrob India Runs candidate rosters, skills, jobs, salaries, settings, or administrative policies.
                    </p>
                  </div>

                  {/* Built-in quick shortcuts */}
                  <div className="pt-2">
                    <span className="text-[10px] font-bold uppercase font-mono text-app-text-secondary/65 tracking-wider block mb-2">Try these quick searches</span>
                    <div className="flex flex-wrap gap-2 justify-center max-w-xl mx-auto">
                      {[
                        "React", "TypeScript", "Python", "Go", "Frontend", "Backend", "Boardroom", "Salary", "Model Lab"
                      ].map((item) => (
                        <button
                          key={item}
                          onClick={() => setQuery(item)}
                          className="px-3 py-1.5 rounded-lg bg-app-secondary-bg hover:bg-primary/10 hover:text-primary border border-app-border text-[11px] font-medium text-app-text-primary transition cursor-pointer"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-app-border/40 flex items-center justify-center gap-6 font-mono text-[9px] font-bold text-app-text-secondary">
                    <span>↑↓ to navigate</span>
                    <span>⏎ to select</span>
                    <span>esc to close</span>
                  </div>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-10 text-center text-xs text-app-text-secondary">
                  <span>No records found matching "</span>
                  <strong className="text-app-text-primary font-bold">{query}</strong>
                  <span>"</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Category structures */}
                  {["Navigation Controls", "Candidates", "Jobs"].map((category) => {
                    const matchesOfCat = searchResults.filter(r => r.category === category);
                    if (matchesOfCat.length === 0) return null;

                    return (
                      <div key={category} className="space-y-1.5">
                        <span className="px-3 text-[10px] font-bold uppercase font-mono text-primary tracking-wider block">
                          {category}
                        </span>

                        <div className="space-y-1">
                          {matchesOfCat.map((res) => {
                            const ItemIcon = res.icon;
                            return (
                              <button
                                key={res.id}
                                onClick={() => handleSelectAction(res.action)}
                                className="w-full text-left p-3 rounded-xl text-xs bg-app-card hover:bg-primary/5 hover:text-primary border border-app-border hover:border-primary/20 flex items-center justify-between text-app-text-primary font-medium transition cursor-pointer"
                              >
                                <div className="flex items-center space-x-3 truncate">
                                  <ItemIcon className="h-4.5 w-4.5 text-primary shrink-0" />
                                  <span className="truncate">{res.label}</span>
                                </div>
                                <span className="ml-2 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase font-mono tracking-wider shrink-0 bg-primary/10 text-primary border border-primary/20">
                                  {res.category === "Navigation Controls" ? "Setting" : res.category === "Candidates" ? "Candidate" : "Job"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom guide strip */}
            <div className="bg-app-secondary-bg/40 border-t border-app-border p-3.5 px-5 flex items-center justify-between text-[10px] text-app-text-secondary font-medium shrink-0">
              <span className="font-mono">SaaS Command Center v1.8</span>
              <span>Total records compiled: {candidates.length} candidates, {jobs.length} jobs</span>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
