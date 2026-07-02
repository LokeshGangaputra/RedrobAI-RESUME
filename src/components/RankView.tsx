import React, { useState, useEffect } from "react";
import { 
  Trophy, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Search, 
  Database,
  RefreshCw,
  Loader2,
  ChevronRight,
  MapPin,
  Briefcase,
  Layers,
  Activity,
  DollarSign
} from "lucide-react";
import { Candidate, JobDescription } from "../types";

interface RankViewProps {
  candidates: Candidate[];
  jobs: JobDescription[];
  onSelectCandidate?: (candidate: Candidate) => void;
  onNavigateToTab?: (tabName: string) => void;
}

interface RankedCandidate {
  candidate_id: string;
  rank: number;
  score: number;
  reasoning: string;
  semantic_score: number;
  behavioral_score: number;
  practical_score: number;
  candidate: Candidate;
}

interface EmbeddingsStatus {
  total: number;
  cached: number;
  computing: boolean;
  percent: number;
}

export const RankView: React.FC<RankViewProps> = ({ 
  candidates, 
  jobs, 
  onSelectCandidate, 
  onNavigateToTab 
}) => {
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || "");
  const [rankedList, setRankedList] = useState<RankedCandidate[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isRanking, setIsRanking] = useState(false);
  const [status, setStatus] = useState<EmbeddingsStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  // Fetch embedding status
  const fetchStatus = async () => {
    try {
      const res = await fetch("/api/embeddings/status");
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
        setStatusLoading(false);
        return data as EmbeddingsStatus;
      }
    } catch (err) {
      console.error("Failed to fetch embedding status", err);
    }
    return null;
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  // Poll embedding status if computing
  useEffect(() => {
    if (!status?.computing) return;

    const interval = setInterval(async () => {
      const currentStatus = await fetchStatus();
      if (currentStatus && !currentStatus.computing) {
        clearInterval(interval);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [status?.computing]);

  // Rank Now Action
  const handleRankNow = async () => {
    if (!selectedJobId) return;
    setIsRanking(true);
    try {
      const res = await fetch("/api/rank", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: selectedJobId, topN: 100 })
      });
      if (res.ok) {
        const data = await res.json();
        setRankedList(data);
      } else {
        console.error("Failed to rank candidates");
      }
    } catch (err) {
      console.error("Error ranking candidates", err);
    } finally {
      setIsRanking(false);
    }
  };

  // Build Embedding Cache Action
  const handleBuildCache = async () => {
    try {
      const res = await fetch("/api/embeddings/compute", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data.started) {
          setStatus(prev => prev ? { ...prev, computing: true } : { total: candidates.length, cached: 0, computing: true, percent: 0 });
        }
      }
    } catch (err) {
      console.error("Error computing embeddings", err);
    }
  };

  // Export CSV Action
  const handleExportCSV = async () => {
    if (!selectedJobId) return;
    try {
      const res = await fetch("/api/export/csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: selectedJobId })
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ranked_candidates_${selectedJobId}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("Error exporting CSV", err);
    }
  };

  const filteredRanked = rankedList.filter(row => {
    const searchTokens = searchTerm.toLowerCase().split(/\s+/).filter(t => t.length > 0);
    const c = row.candidate;
    return searchTokens.length === 0 || searchTokens.every(token => 
      c.name.toLowerCase().includes(token) ||
      (c.title || "").toLowerCase().includes(token) ||
      row.candidate_id.toLowerCase().includes(token) ||
      row.reasoning.toLowerCase().includes(token)
    );
  });

  // Color-coded badge helper
  const getScoreBadgeClass = (score: number) => {
    if (score >= 0.85) {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    } else if (score >= 0.65) {
      return "bg-amber-50 text-amber-700 border-amber-200";
    } else {
      return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in font-sans">
      
      {/* SECTION 1 — Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-400/20 px-3 py-1 rounded-full text-indigo-300 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="h-3 w-3" />
              <span>Matching Engine</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight">Rank Candidates</h2>
            <p className="text-slate-400 text-sm max-w-xl leading-relaxed">
              Semantic AI matching — not keyword filtering. Calculates high-dimensional vector similarities utilizing Gemini embeddings to evaluate precise experience calibration.
            </p>
          </div>

          <div className="shrink-0 bg-slate-800/40 backdrop-blur-md border border-slate-700/50 p-4 rounded-2xl flex items-center gap-3">
            <Database className="h-5 w-5 text-indigo-400" />
            <div className="text-xs">
              <div className="font-semibold text-slate-300">Embedding Cache Status</div>
              <div className="text-slate-400 mt-0.5 font-mono">
                {statusLoading ? (
                  "Checking..."
                ) : (
                  `${status?.cached || 0} / ${status?.total || 0} (${status?.percent || 0}%)`
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none" />
      </div>

      {/* SECTION 2 — Controls Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1 space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Select Job Position</label>
            <div className="flex gap-3">
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="block w-full rounded-xl border-slate-200 px-4 py-3 text-sm focus:border-indigo-600 focus:ring-indigo-600/20 bg-slate-50/50 transition duration-150 cursor-pointer"
              >
                <option value="">-- Choose Job Description --</option>
                {jobs.map(j => (
                  <option key={j.id} value={j.id}>
                    {j.title} ({j.department})
                  </option>
                ))}
              </select>
              <button
                onClick={handleRankNow}
                disabled={isRanking || !selectedJobId}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-600/10 transition flex items-center gap-2 cursor-pointer shrink-0"
              >
                {isRanking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Ranking...</span>
                  </>
                ) : (
                  <span>Rank Now</span>
                )}
              </button>
            </div>
          </div>

          <div className="shrink-0 flex items-end">
            <button
              onClick={handleExportCSV}
              disabled={rankedList.length === 0}
              className={`px-5 py-3 text-sm font-bold rounded-xl flex items-center justify-center space-x-2 shadow-md transition duration-150 ${
                rankedList.length === 0
                  ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 shadow-emerald-700/10 cursor-pointer"
              }`}
            >
              <Download className="h-4.5 w-4.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBuildCache}
              disabled={statusLoading || status?.computing || status?.cached === status?.total}
              className={`px-4 py-2 text-xs font-semibold rounded-lg border transition ${
                status?.computing
                  ? "bg-amber-50 text-amber-600 border-amber-200 cursor-not-allowed"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer"
              }`}
            >
              {status?.computing ? (
                <span className="flex items-center gap-1.5">
                  <RefreshCw className="h-3 w-3 animate-pulse" />
                  Building Cache...
                </span>
              ) : (
                "Build Embedding Cache"
              )}
            </button>

            {status && (
              <span className="text-xs text-slate-500 font-medium">
                {status.computing ? (
                  <span className="text-amber-600 animate-pulse">Running background compilation...</span>
                ) : status.cached === status.total ? (
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    All embeddings cached
                  </span>
                ) : (
                  <span>Cached: <strong>{status.cached}</strong> / {status.total}</span>
                )}
              </span>
            )}
          </div>

          {status && status.computing && (
            <div className="w-full sm:w-48 bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full transition-all duration-300" 
                style={{ width: `${status.percent}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3 — Loading / Empty / Results States */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden min-h-[300px] flex flex-col justify-between">
        {isRanking ? (
          /* LOADING STATE */
          <div className="flex-1 flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">Analyzing candidates semantically...</h3>
              <p className="text-xs text-slate-400">Gemini vectors and compliance parameters are compiling...</p>
            </div>
          </div>
        ) : rankedList.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex-1 flex flex-col items-center justify-center py-20 space-y-4 text-center">
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-full text-slate-400">
              <Trophy className="h-8 w-8 text-slate-300" />
            </div>
            <div className="space-y-1 max-w-sm px-4">
              <h3 className="text-base font-bold text-slate-900">Semantic Engine Idle</h3>
              <p className="text-xs text-slate-500">
                Select a target role description above and click <strong className="text-indigo-600">Rank Now</strong> to execute high-dimensional vector matching and behavioral calibration.
              </p>
            </div>
          </div>
        ) : (
          /* RESULTS STATE */
          <div className="flex flex-col divide-y divide-slate-100">
            {/* Search filter in results */}
            <div className="p-4 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search ranking results..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>
              <div className="text-xs text-slate-500 font-medium">
                Showing <strong>{filteredRanked.length}</strong> of {rankedList.length} ranked profiles
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                    <th className="py-3 px-4 w-16 text-center">Rank</th>
                    <th className="py-3 px-4 w-40">Candidate ID</th>
                    <th className="py-3 px-4">Candidate Profile</th>
                    <th className="py-3 px-4 text-center">Fit Score</th>
                    <th className="py-3 px-4 hidden md:table-cell w-48">Score Breakdown</th>
                    <th className="py-3 px-4 w-72">AI Explanation Reasoning</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {filteredRanked.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        No ranking entries matched your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredRanked.map((row) => {
                      const c = row.candidate;
                      return (
                        <tr key={row.candidate_id} className="hover:bg-slate-50/80 transition-all border-b border-slate-100">
                          {/* Rank Icon or number */}
                          <td className="py-3 px-4 text-center">
                            {row.rank === 1 ? (
                              <span className="inline-flex items-center justify-center p-1 bg-amber-50 rounded-full border border-amber-200 text-amber-600" title="First Place Gold">
                                <Trophy className="h-4 w-4" />
                              </span>
                            ) : row.rank === 2 ? (
                              <span className="inline-flex items-center justify-center p-1 bg-slate-100 rounded-full border border-slate-200 text-slate-600" title="Second Place Silver">
                                <Trophy className="h-4 w-4" />
                              </span>
                            ) : row.rank === 3 ? (
                              <span className="inline-flex items-center justify-center p-1 bg-orange-50 rounded-full border border-orange-200 text-orange-600" title="Third Place Bronze">
                                <Trophy className="h-4 w-4" />
                              </span>
                            ) : (
                              <span className="text-slate-500 font-bold font-mono">#{row.rank}</span>
                            )}
                          </td>

                          {/* Candidate ID */}
                          <td className="py-3 px-4 font-mono font-bold text-slate-500 text-xs">
                            {row.candidate_id}
                          </td>

                          {/* Candidate Name & Current Position */}
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-bold text-slate-900">{c.name}</div>
                              <div className="text-[10px] text-slate-400 mt-0.5 max-w-[180px] truncate">
                                {c.title}
                              </div>
                            </div>
                          </td>

                          {/* Fit Score Badge */}
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-1 text-xs font-bold font-mono border rounded-full ${getScoreBadgeClass(row.score)}`}>
                              {row.score.toFixed(4)}
                            </span>
                          </td>

                          {/* Semantic/Behavioral/Practical Micro Progress Bars */}
                          <td className="py-3 px-4 hidden md:table-cell">
                            <div className="space-y-1.5">
                              {/* Semantic */}
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider w-8">Sem:</span>
                                <div className="flex-1 bg-slate-100 h-1 rounded-full overflow-hidden">
                                  <div className="bg-indigo-600 h-full" style={{ width: `${row.semantic_score * 100}%` }} />
                                </div>
                                <span className="font-mono text-[9px] text-indigo-600 font-bold">{(row.semantic_score * 100).toFixed(0)}</span>
                              </div>
                              {/* Behavioral */}
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider w-8">Beh:</span>
                                <div className="flex-1 bg-slate-100 h-1 rounded-full overflow-hidden">
                                  <div className="bg-violet-600 h-full" style={{ width: `${row.behavioral_score * 100}%` }} />
                                </div>
                                <span className="font-mono text-[9px] text-violet-600 font-bold">{(row.behavioral_score * 100).toFixed(0)}</span>
                              </div>
                              {/* Practical */}
                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider w-8">Prac:</span>
                                <div className="flex-1 bg-slate-100 h-1 rounded-full overflow-hidden">
                                  <div className="bg-sky-600 h-full" style={{ width: `${row.practical_score * 100}%` }} />
                                </div>
                                <span className="font-mono text-[9px] text-sky-600 font-bold">{(row.practical_score * 100).toFixed(0)}</span>
                              </div>
                            </div>
                          </td>

                          {/* Reasoning String */}
                          <td className="py-3 px-4 font-sans max-w-[280px] truncate text-slate-500 leading-normal" title={row.reasoning}>
                            {row.reasoning}
                          </td>

                          {/* View Profile Action */}
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => {
                                if (onSelectCandidate) onSelectCandidate(c);
                                if (onNavigateToTab) onNavigateToTab("Candidates");
                              }}
                              className="text-indigo-600 hover:text-indigo-800 font-bold inline-flex items-center gap-0.5 cursor-pointer text-xs"
                            >
                              <span>View Profile</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 4 — Score Explanation Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-4">Unified Match Index Methodology</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-indigo-650 font-bold">
              <Layers className="h-4.5 w-4.5" />
              <h4 className="text-sm">Semantic Match (55%)</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              How closely this candidate's actual career experience matches what the role requires — powered by AI embeddings, not keyword counting.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-violet-600 font-bold">
              <Activity className="h-4.5 w-4.5" />
              <h4 className="text-sm">Behavioral Signals (30%)</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Response rate, interview reliability, GitHub activity, notice period, and platform engagement.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sky-600 font-bold">
              <DollarSign className="h-4.5 w-4.5" />
              <h4 className="text-sm">Practical Fit (15%)</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Salary expectations vs budget, work mode preference, and location/relocation alignment.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
