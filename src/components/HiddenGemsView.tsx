import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { Candidate } from "../types";

interface HiddenGemsViewProps {
  candidates: Candidate[];
  onSelectCandidate: (candidate: Candidate) => void;
  onNavigateToTab: (tabId: string) => void;
}

export const HiddenGemsView: React.FC<HiddenGemsViewProps> = ({ 
  candidates, 
  onSelectCandidate,
  onNavigateToTab
}) => {
  // Sort candidates by hiddenGemScore descending and pick top ones
  const gems = [...candidates]
    .filter(c => c.hiddenGemScore >= 75)
    .sort((a,b) => b.hiddenGemScore - a.hiddenGemScore);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Informative Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-600 to-yellow-600 p-8 md:p-10 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-950/20 via-transparent to-transparent"></div>
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center space-x-1 rounded-full bg-white/10 px-3 py-1 border border-white/15 text-white text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Anti-ATS Filter Mode</span>
          </div>
          <h2 className="font-sans text-2xl font-bold tracking-tight">
            Hidden Gem Discovery Engine
          </h2>
          <p className="text-xs text-amber-50 leading-relaxed text-justify">
            Traditional Applicant Tracking Systems (ATS) reject stellar minds merely for lacking tenure or high search counts. Redrob's **Hidden Gem Score** unmasks top talent by scoring verified GitHub contributions, prompt feedback rates, and skill challenge scores.
          </p>
        </div>

        <div className="shrink-0 relative z-10">
          <div className="bg-amber-900/40 backdrop-blur border border-amber-500/20 px-4 py-3 rounded-2xl text-center">
            <p className="text-[10px] text-amber-200 uppercase font-mono tracking-wider font-bold">Gems Identified</p>
            <p className="font-sans text-3xl font-black">{gems.length}</p>
          </div>
        </div>
      </div>

      {/* Grid of gems */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {gems.map((gem) => (
          <div 
            key={gem.id}
            onClick={() => {
              onSelectCandidate(gem);
              onNavigateToTab("Candidates");
            }}
            className="group relative bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-lg hover:border-amber-400 transition-all duration-300 flex flex-col justify-between cursor-pointer"
          >
            {/* Top row */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] font-bold text-gray-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded">
                  {gem.id}
                </span>

                <div className="flex items-center space-x-1.5 rounded-full bg-amber-50 border border-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                  <Sparkles className="h-3 w-3 animate-pulse" />
                  <span>{gem.hiddenGemScore} Gem Score</span>
                </div>
              </div>

              <div>
                <h4 className="font-sans text-base font-bold text-gray-950 group-hover:text-amber-600 transition-colors">
                  {gem.name}
                </h4>
                <p className="text-xs text-gray-500 truncate mt-0.5 font-medium">
                  {gem.title}
                </p>
              </div>

              <p className="text-xs text-gray-400 leading-normal line-clamp-3 text-justify font-sans">
                {gem.bio}
              </p>

              {/* Unique metrics reasons */}
              <div className="bg-amber-50/20 border border-amber-100/30 rounded-2xl p-3.5 space-y-2 text-[11px]">
                <span className="font-mono text-[9px] font-semibold text-amber-700 uppercase">Why S/he's a Gem:</span>
                <div className="space-y-1.5 font-medium text-gray-600">
                  <div className="flex items-center space-x-1.5">
                    <span className="h-1.5 w-1.5 bg-amber-500 rounded-full shrink-0"></span>
                    <span>Github score of {gem.redrob_signals.github_activity_score}/10</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="h-1.5 w-1.5 bg-amber-500 rounded-full shrink-0"></span>
                    <span>Only {gem.redrob_signals.profile_views_received_30d} views past month</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row */}
            <div className="mt-6 pt-3.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
              <span>{gem.profile.years_of_experience} yrs exp</span>
              <span className="font-semibold text-amber-700 flex items-center space-x-0.5 group-hover:translate-x-0.5 transition-transform font-sans text-xs">
                <span>Unlock Career DNA</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
