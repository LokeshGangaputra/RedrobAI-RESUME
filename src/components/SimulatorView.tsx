import React, { useState, useEffect, useRef } from "react";
import { 
  TrendingUp, 
  HelpCircle, 
  Loader2, 
  Sparkles, 
  Flame, 
  Award, 
  Briefcase,
  AlertCircle
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from "recharts";
import { Candidate, JobDescription, SimulationResult } from "../types";
import { useNotification } from "../context/NotificationContext";

interface SimulatorViewProps {
  candidates: Candidate[];
  jobs: JobDescription[];
  currentCandidateId: string;
  currentJobId: string;
}

export const SimulatorView: React.FC<SimulatorViewProps> = ({ 
  candidates, 
  jobs, 
  currentCandidateId, 
  currentJobId 
}) => {
  const [selectedCandId, setSelectedCandId] = useState(currentCandidateId || (candidates[0]?.id || ""));
  const [selectedJobId, setSelectedJobId] = useState(currentJobId || (jobs[0]?.id || ""));
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [liveTimelineData, setLiveTimelineData] = useState<any[]>([]);
  const [simulationProgress, setSimulationProgress] = useState<number>(0);
  const [currentProgressText, setCurrentProgressText] = useState<string>("");
  const [showResult, setShowResult] = useState<boolean>(false);

  const selectedCandidate = candidates.find(c => c.id === selectedCandId);
  const selectedJob = jobs.find(j => j.id === selectedJobId);

  const timersRef = useRef<any[]>([]);
  const { success, error: toastError } = useNotification();

  useEffect(() => {
    return () => {
      timersRef.current.forEach(t => clearTimeout(t));
    };
  }, []);

  const triggerSimulation = async () => {
    if (!selectedCandId || !selectedJobId) return;
    
    // Clear any previous simulation timers
    timersRef.current.forEach(t => clearTimeout(t));
    timersRef.current = [];

    setLoading(true);
    setError(null);
    setSimulation(null);
    setShowResult(false);
    setLiveTimelineData([]);
    setSimulationProgress(0);
    setCurrentProgressText("");
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId: selectedCandId, jobId: selectedJobId })
      });
      if (!res.ok) {
        throw new Error("Failed to compile outcome simulation.");
      }
      const data = await res.json();
      setSimulation(data);
      setLoading(false);
      setShowResult(true);

      // Start progressive timeline visual drawing
      setCurrentProgressText("Loading historical metrics baseline...");
      const t1 = setTimeout(() => {
        setLiveTimelineData([data.quarterlyTimeline[0]]);
        setSimulationProgress(25);
        setCurrentProgressText("Projected Q1: Initial Onboarding Integration...");
        
        const t2 = setTimeout(() => {
          setLiveTimelineData([data.quarterlyTimeline[0], data.quarterlyTimeline[1]]);
          setSimulationProgress(50);
          setCurrentProgressText("Projected Q2: Active Value Realization...");
          
          const t3 = setTimeout(() => {
            setLiveTimelineData([data.quarterlyTimeline[0], data.quarterlyTimeline[1], data.quarterlyTimeline[2]]);
            setSimulationProgress(75);
            setCurrentProgressText("Projected Q3: Potential Promotion Timeline...");
            
            const t4 = setTimeout(() => {
              setLiveTimelineData(data.quarterlyTimeline);
              setSimulationProgress(100);
              setCurrentProgressText("Projected Q4: Peak Steady State Productivity!");
            }, 800);
            timersRef.current.push(t4);
          }, 800);
          timersRef.current.push(t3);
        }, 800);
        timersRef.current.push(t2);
      }, 800);
      timersRef.current.push(t1);

      success(`Successfully modeled the performance growth trajectory for ${selectedCandidate?.name || "the candidate"}.`, "Simulation Completed");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setLoading(false);
      toastError("Failed to compile success projection parameters.", "Simulation Failed");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      
      {/* Simulation Selector Controls */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-1 bg-indigo-50 px-2 py-0.5 rounded text-indigo-700 text-[10px] uppercase tracking-wider font-mono font-bold">
            <TrendingUp className="h-3 w-3" />
            <span>Redrob Outcome Engine</span>
          </div>
          <h3 className="font-sans text-lg font-bold text-gray-950">
            Hiring Outcome Predictive Simulator
          </h3>
          <p className="text-xs text-gray-500 max-w-xl">
            Simulate future workforce metrics over a 12-month period. Understand expected team velocity, onboarding durations, and promotion timelines.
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
                setSimulation(null);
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
            <label className="text-[11px] font-bold text-gray-400 uppercase font-mono">Select Destination Job</label>
            <select
              value={selectedJobId}
              onChange={(e) => {
                setSelectedJobId(e.target.value);
                setSimulation(null);
              }}
              className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
            >
              <option value="">-- Choose Job --</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>{j.title} ({j.department})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={triggerSimulation}
            disabled={loading || !selectedCandId || !selectedJobId}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 text-xs font-bold transition-all shadow-md shadow-indigo-600/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating Projections...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Simulate 12-Mo Outcome</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 border border-rose-150 bg-rose-50 text-rose-700 rounded-xl text-xs flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center shadow-sm space-y-4">
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin mx-auto" />
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase font-mono tracking-wider">Compiling quarterly math models</h4>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto leading-relaxed">
              Synthesizing learning curves, interview friction parameters, and retention coefficients to project quarterly values.
            </p>
          </div>
        </div>
      )}

      {/* Simulation Results Display */}
      {showResult && (
        <div className="space-y-6">
          
          {/* Progressive compilation status bar */}
          {simulationProgress < 100 && (
            <div className="rounded-3xl border border-indigo-100 bg-indigo-50/10 p-5 space-y-3 animate-pulse">
              <div className="flex items-center justify-between text-xs font-bold text-indigo-950 font-mono uppercase">
                <span>Outcome Simulation Engine running...</span>
                <span>{simulationProgress}% Complete</span>
              </div>
              <div className="w-full bg-indigo-100/50 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-indigo-600 h-full transition-all duration-500 rounded-full" 
                  style={{ width: `${simulationProgress}%` }}
                ></div>
              </div>
              <p className="text-[10px] text-indigo-500 font-mono italic">{currentProgressText}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            
            {/* Chart visual representation */}
            <div className="lg:col-span-2 rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm space-y-6 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-sans text-sm font-semibold text-gray-900">Career Acceleration Trend</h4>
                  <p className="text-xs text-gray-400">Quarter-over-quarter predicted progression</p>
                </div>
                <TrendingUp className="h-5 w-5 text-indigo-600" />
              </div>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveTimelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="quarter" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} domain={[0, 120]} />
                    <Tooltip />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
                    <Line type="monotone" name="Business Value" dataKey="businessValue" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" name="Productivity" dataKey="productivity" stroke="#06b6d4" strokeWidth={2.5} dot={{ r: 4 }} />
                    <Line type="monotone" name="Retention" dataKey="retention" stroke="#10b981" strokeWidth={2.2} strokeDasharray="4 4" dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Key metrics summaries */}
            <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <h4 className="font-sans text-sm font-semibold text-gray-900">Hiring Probability Accents</h4>
                
                <div className={`space-y-4 transition-opacity duration-300 ${simulationProgress < 100 ? "opacity-40" : "opacity-100"}`}>
                  {/* Accent 1 */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-gray-700">Expected Promotion</p>
                      <p className="text-[10px] text-gray-400">Estimated timelines</p>
                    </div>
                    <span className="font-sans text-sm font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-xl">
                      {simulation?.promotionTimelineMonths} Months
                    </span>
                  </div>

                  {/* Accent 2 */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-gray-700">Peak Productivity</p>
                      <p className="text-[10px] text-gray-400 font-sans">Index at quarter 4</p>
                    </div>
                    <span className="font-sans text-sm font-bold text-cyan-600 bg-cyan-50 border border-cyan-100 px-2.5 py-1 rounded-xl">
                      {simulation?.productivity}% Index
                    </span>
                  </div>

                  {/* Accent 3 */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-gray-700">12-Mo Retention Probability</p>
                      <p className="text-[10px] text-gray-400">Survival duration metrics</p>
                    </div>
                    <span className="font-sans text-sm font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-xl">
                      {simulation?.retention}% probability
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100/50 flex items-center space-x-2">
                <Flame className="h-4 w-4 text-indigo-600" />
                <span className="text-[10px] text-indigo-900 font-semibold leading-normal">
                  Predictive analytics have a 15% margin of variance based on team chemistry.
                </span>
              </div>
            </div>

            {/* Narrative text card below */}
            <div className={`lg:col-span-3 rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm space-y-4 transition-opacity duration-300 ${simulationProgress < 100 ? "opacity-30" : "opacity-100 animate-fade-in"}`}>
              <div className="flex items-center space-x-2">
                <Award className="h-4 w-4 text-indigo-600" />
                <h4 className="font-sans text-sm font-semibold text-gray-900">AI-Synthesized Outcome Assessment</h4>
              </div>
              
              <p className="text-xs text-gray-600 leading-relaxed text-justify bg-indigo-50/20 p-5 rounded-2xl border border-indigo-100/30 font-sans">
                {simulationProgress < 100 ? "Calculating qualitative projection outcome blocks..." : simulation?.aiSimulationNarrative}
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
