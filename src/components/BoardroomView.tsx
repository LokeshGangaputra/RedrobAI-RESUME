import React, { useState, useEffect } from "react";
import { 
  MessageSquareShare, 
  HelpCircle, 
  Loader2, 
  Sparkles, 
  User, 
  ThumbsUp, 
  AlertTriangle,
  Award
} from "lucide-react";
import { Candidate, JobDescription, BoardroomDebate } from "../types";
import { useNotification } from "../context/NotificationContext";

interface BoardroomViewProps {
  candidates: Candidate[];
  jobs: JobDescription[];
  currentCandidateId: string;
  currentJobId: string;
}

export const BoardroomView: React.FC<BoardroomViewProps> = ({ 
  candidates, 
  jobs, 
  currentCandidateId, 
  currentJobId 
}) => {
  const [selectedCandId, setSelectedCandId] = useState(currentCandidateId || (candidates[0]?.id || ""));
  const [selectedJobId, setSelectedJobId] = useState(currentJobId || (jobs[0]?.id || ""));
  const [debate, setDebate] = useState<BoardroomDebate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { success, error: toastError } = useNotification();

  const [liveOpinionIndex, setLiveOpinionIndex] = useState<number>(-1);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const selectedCandidate = candidates.find(c => c.id === selectedCandId);
  const selectedJob = jobs.find(j => j.id === selectedJobId);

  const triggerDebate = async () => {
    if (!selectedCandId || !selectedJobId) return;
    setLoading(true);
    setError(null);
    setDebate(null);
    setLiveOpinionIndex(-1);
    setIsTyping(false);
    try {
      const res = await fetch("/api/boardroom-debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId: selectedCandId, jobId: selectedJobId })
      });
      if (!res.ok) {
        throw new Error("Failed to receive boardroom narrative.");
      }
      const data = await res.json();
      setDebate(data);
      setLiveOpinionIndex(0);
      success(`Boardroom debate simulated successfully. Consensus: ${data.consensusScore}%.`, "Debate Generated");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      toastError("Could not generate boardroom simulation.", "Debate Generation Failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!debate || liveOpinionIndex < 0 || liveOpinionIndex >= debate.agentOpinions.length) {
      return;
    }

    setIsTyping(true);
    
    // Timer to stop typing and reveal message after 2000ms
    const typingTimer = setTimeout(() => {
      setIsTyping(false);
    }, 2000);

    // Timer to move to the next speaker after 5500ms total (2000ms typing + 3500ms reading)
    const nextTimer = setTimeout(() => {
      setLiveOpinionIndex(prev => prev + 1);
    }, 5500);

    return () => {
      clearTimeout(typingTimer);
      clearTimeout(nextTimer);
    };
  }, [liveOpinionIndex, debate]);

  // Get color for consensus score
  const getConsensusColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (score >= 60) return "text-indigo-600 bg-indigo-50 border-indigo-200";
    if (score >= 40) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getSentimentEmoji = (sentiment: string) => {
    if (sentiment === "positive") return "👍 Approved";
    if (sentiment === "skeptical") return "🤔 Skeptical";
    if (sentiment === "mixed") return "⚖️ Mixed Feedback";
    return "💬 Neutral Statement";
  };

  const getPersonaBg = (alias: string) => {
    if (alias === "cto") return "bg-red-50 text-red-700 border-red-150";
    if (alias === "hr") return "bg-emerald-50 text-emerald-700 border-emerald-150";
    if (alias === "em") return "bg-blue-50 text-blue-700 border-blue-150";
    return "bg-amber-50 text-amber-700 border-amber-150"; // ceo
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      
      {/* Configuration Header Card */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-1 bg-indigo-50 px-2 py-0.5 rounded text-indigo-700 text-[10px] uppercase tracking-wider font-mono font-bold">
            <MessageSquareShare className="h-3 w-3" />
            <span>AI Interview Panel</span>
          </div>
          <h3 className="font-sans text-lg font-bold text-gray-950">
            AI Hiring Panel Simulator
          </h3>
          <p className="text-xs text-gray-500 max-w-xl">
            Simulate an evaluation meeting between virtual advisors reviewing candidate capabilities, salary requirements, and availability.
          </p>
        </div>

        {/* Form controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-400 uppercase font-mono">Select Candidate</label>
            <select
              value={selectedCandId}
              onChange={(e) => {
                setSelectedCandId(e.target.value);
                setDebate(null);
              }}
              className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
            >
              <option value="">-- Choose Candidate --</option>
              {candidates.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.title})</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-400 uppercase font-mono">Select Job Description</label>
            <select
              value={selectedJobId}
              onChange={(e) => {
                setSelectedJobId(e.target.value);
                setDebate(null);
              }}
              className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
            >
              <option value="">-- Choose Job Posting --</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>{j.title} ({j.department})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={triggerDebate}
            disabled={loading || !selectedCandId || !selectedJobId}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 text-xs font-bold transition-all shadow-md shadow-indigo-600/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Evaluating...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Start Evaluation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 border border-rose-150 bg-rose-50 text-rose-700 rounded-xl text-xs flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Debate Outputs */}
      {loading && (
        <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center shadow-sm space-y-4">
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin mx-auto" />
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase font-mono tracking-wider">Compiling Agent Feedback</h4>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto leading-relaxed">
              Gemini model is reviewing Candidate Redrob metrics, GitHub logs, notice metrics and Expected LPA to generate synthetic boardroom narratives.
            </p>
          </div>
        </div>
      )}

      {debate && !loading && (
        <div className="space-y-6">
          
          {/* Consensus Overview Card (revealed once discussion is complete) */}
          {liveOpinionIndex >= debate.agentOpinions.length ? (
            <div className="rounded-3xl border border-indigo-200 bg-indigo-50/10 p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 animate-fade-in">
              <div className="space-y-3">
                <h4 className="font-sans text-sm font-bold text-gray-400 uppercase font-mono tracking-wider">Committee Decision Overview</h4>
                
                <div className="flex items-center space-x-3">
                  <div className={`px-4 py-2.5 rounded-2xl border font-bold text-lg font-sans flex items-center space-x-1.5 ${getConsensusColor(debate.consensusScore)}`}>
                    <Award className="h-5 w-5" />
                    <span>{debate.consensusScore}% Consensus</span>
                  </div>
                  
                  <span className="text-xs font-semibold text-gray-500">
                    {debate.consensusScore >= 70 ? "✅ Recommended for Placement" : "⚠️ Needs Secondary Alignment"}
                  </span>
                </div>

                <div className="pt-2 text-xs text-gray-600 space-y-1">
                  <span className="font-mono uppercase font-bold text-[10px] text-gray-400 block">Identified Friction points / Concerns:</span>
                  <p className="leading-relaxed bg-slate-50 border border-gray-100 p-3 rounded-xl text-justify font-sans">{debate.disagreements}</p>
                </div>
              </div>

              <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100 space-y-2 shrink-0 md:w-64 text-center">
                <span className="font-mono text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Candidate DNA Brief</span>
                <p className="text-xs font-bold text-indigo-900 truncate">{selectedCandidate?.name}</p>
                <p className="text-[10px] text-indigo-600 font-medium">Recruits: ₹{selectedCandidate?.redrob_signals.expected_salary_range_inr_lpa.min} - {selectedCandidate?.redrob_signals.expected_salary_range_inr_lpa.max} INR LPA</p>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-950 bg-slate-900 text-white p-6 text-center shadow-sm space-y-2 animate-pulse">
              <span className="text-[9px] font-bold uppercase tracking-widest text-indigo-400 font-mono">Live Conference Session In Progress</span>
              <p className="text-xs text-slate-300">Board directors are debating technical depth, retention risk indices, and CTC brackets...</p>
            </div>
          )}

          {/* Dialog Flow */}
          <div className="space-y-4">
            {debate.agentOpinions.slice(0, liveOpinionIndex + 1).map((op, idx) => {
              const isCurrentSpeakerTyping = idx === liveOpinionIndex && isTyping;
              return (
                <div 
                  key={idx}
                  className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm flex flex-col md:flex-row items-start gap-4 hover:shadow-md hover:shadow-slate-500/[0.01] transition-all animate-fade-in"
                >
                  {/* Agent avatar and moniker */}
                  <div className="w-full md:w-48 shrink-0 space-y-2">
                    <div className="flex items-center space-x-3 md:flex-col md:space-x-0 md:space-y-2 text-left md:text-center">
                      <div className={`h-11 w-11 rounded-full flex items-center justify-center font-sans font-black text-sm uppercase border cursor-default shadow-sm ${getPersonaBg(op.avatar)}`}>
                        {op.agentName.substring(0, 2)}
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-gray-900 leading-tight">
                          {op.agentName}
                        </h5>
                        <span className="font-mono text-[9px] text-gray-400 uppercase tracking-wide">
                          {op.role}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Agent statement speech bubble */}
                  <div className="flex-1 space-y-2 text-justify">
                    <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                      <span className="text-[10px] font-bold text-gray-400 font-mono uppercase">Monitored Sentiment</span>
                      <span className="text-[10px] font-bold text-indigo-600">
                        {isCurrentSpeakerTyping ? "⏳ Analyzing metrics..." : getSentimentEmoji(op.sentiment)}
                      </span>
                    </div>

                    {isCurrentSpeakerTyping ? (
                      <div className="flex items-center space-x-2 py-3">
                        <Loader2 className="h-3 w-3 text-indigo-600 animate-spin" />
                        <span className="text-xs font-medium text-gray-400 italic font-mono">Formulating real-time assessment statement...</span>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-700 leading-relaxed font-sans italic animate-fade-in">
                        "{op.statement}"
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
};
