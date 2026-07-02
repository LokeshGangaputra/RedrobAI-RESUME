import React from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  RadarChart
} from "recharts";
import { Candidate, CareerDNA } from "../types";
import { 
  BrainCircuit, 
  Award, 
  Lightbulb, 
  Compass, 
  Briefcase, 
  GraduationCap, 
  ShieldCheck, 
  Clock 
} from "lucide-react";

interface CareerDNAViewProps {
  candidate: Candidate;
}

export const CareerDNAView: React.FC<CareerDNAViewProps> = ({ candidate }) => {
  const dna = candidate.careerDNA;

  // Make list data for radar or column charts
  const competencyData = [
    { name: "Tech Intel", value: dna.technicalIntelligence, desc: "Subject matter expertise & coding scores." },
    { name: "Learning Vel", value: dna.learningVelocity, desc: "Commit speed, side projects & tool onboarding." },
    { name: "Leadership", value: dna.leadershipPotential, desc: "Peer influence, company scale, & team guiding." },
    { name: "Execution", value: dna.executionAbility, desc: "Onboarding duration & deliverable completeness." },
    { name: "Adaptability", value: dna.adaptability, desc: "Relocation, commute & flexible setup." },
    { name: "Innovation", value: dna.innovationPotential, desc: "Pivotal contribution & ML experimentation." },
    { name: "Comm", value: dna.communicationCapability, desc: "Response speed & language diversity." },
    { name: "Ownership", value: dna.ownershipIndex, desc: "Initiative & self-directed completions." },
    { name: "Business Think", value: dna.businessThinking, desc: "Industry context & KPI orientation." },
    { name: "Problem Solving", value: dna.problemSolvingAbility, desc: "Analytical frameworks & debugger velocity." }
  ];

  return (
    <div className="space-y-6">
      {/* Visual Identity Brief */}
      <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-indigo-50/50 to-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-1 bg-indigo-50 px-2 py-0.5 rounded text-indigo-700 text-[10px] uppercase tracking-wider font-mono font-bold">
            <BrainCircuit className="h-3 w-3" />
            <span>Redrob Signal Map</span>
          </div>
          <h3 className="font-sans text-lg font-bold text-gray-950">
            Talent DNA Fingerprint of {candidate.name}
          </h3>
          <p className="text-xs text-gray-600 max-w-xl leading-relaxed">
            Proprietary composite profile score mapping professional longevity indicators alongside verified tech attributes.
          </p>
        </div>

        <div className="flex space-x-4 shrink-0 text-center">
          <div className="bg-indigo-600 text-white rounded-xl px-4 py-3 shadow-md border border-indigo-700">
            <p className="text-xs text-indigo-200">Recruitability Index</p>
            <p className="font-sans text-2xl font-bold">{candidate.recruitabilityIndex}%</p>
          </div>
          <div className="bg-amber-600 text-white rounded-xl px-4 py-3 shadow-md border border-amber-700">
            <p className="text-xs text-amber-200">Hidden Gem Score</p>
            <p className="font-sans text-2xl font-bold">{candidate.hiddenGemScore}/100</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Competencies chart */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="font-sans text-sm font-semibold text-gray-900">Radar Mapping</h4>
            <p className="text-xs text-gray-400">Holistic overview of core capacity markers</p>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={competencyData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="name" stroke="#64748b" fontSize={9} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" fontSize={8} />
                <Radar name={candidate.name} dataKey="value" stroke="#4f46e5" fill="#818cf8" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Competencies details */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <h4 className="font-sans text-sm font-semibold text-gray-900">Career Marker Scores</h4>
          
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 h-72 overflow-y-auto pr-1">
            {competencyData.map((d) => (
              <div key={d.name} className="rounded-xl border border-gray-50 bg-slate-50/50 p-3 hover:bg-indigo-50/5 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">{d.name}</span>
                  <span className={`font-mono text-xs font-bold ${d.value > 80 ? "text-indigo-600" : (d.value > 60 ? "text-slate-700" : "text-gray-500")}`}>
                    {d.value}%
                  </span>
                </div>
                
                {/* Progress bar */}
                <div className="mt-1.5 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${d.value}%` }}></div>
                </div>

                <p className="text-[10px] text-gray-400 mt-1.5 leading-relaxed">
                  {d.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
