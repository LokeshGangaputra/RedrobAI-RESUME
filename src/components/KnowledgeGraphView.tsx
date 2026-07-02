import React, { useState, useEffect, useRef } from "react";
import { GitFork, Loader2, RefreshCw, ZoomIn, Info, HelpCircle, Sparkles, Award } from "lucide-react";

interface GraphNode {
  id: string;
  label: string;
  type: "job" | "skill" | "candidate" | "company";
  val: number;
  group: number;
  x?: number;
  y?: number;
  isLeadership?: boolean;
  isHiddenGem?: boolean;
  yearsOfExperience?: number;
  recruitability?: number;
  growthPotential?: number;
  domain?: string;
  headline?: string;
  currentCompany?: string;
  careerGrowthRating?: string;
  transferableSkills?: string[];
}

interface GraphLink {
  source: string;
  target: string;
  rel: string;
  weight: number;
}

export const KnowledgeGraphView: React.FC = () => {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 450 });

  // Handle ResizeObserver as per Guidelines
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 400),
          height: Math.max(height, 400)
        });
      }
    });
    observer.observe(containerRef.current);
    return () => {
      observer.disconnect();
    };
  }, []);

  const fetchGraph = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/knowledge-graph");
      if (res.ok) {
        const data = await res.json();
        const rNodes: GraphNode[] = data.nodes || [];
        const rLinks: GraphLink[] = data.links || [];

        // Build a secure mathematical geometric coordinates layout
        // Center the jobs, scatter skills in the next ring, candidates in the third ring, etc.
        const width = dimensions.width || 600;
        const height = dimensions.height || 450;
        const centerX = width / 2;
        const centerY = height / 2;

        const processedNodes = rNodes.map((node, index) => {
          let x = centerX;
          let y = centerY;

          if (node.type === "job") {
            const angle = (index / Math.max(1, rNodes.filter(n => n.type === "job").length)) * Math.PI * 2;
            x = centerX + Math.cos(angle) * 70;
            y = centerY + Math.sin(angle) * 70;
          } else if (node.type === "skill") {
            const subList = rNodes.filter(n => n.type === "skill");
            const idx = subList.findIndex(n => n.id === node.id);
            const angle = (idx / Math.max(1, subList.length)) * Math.PI * 2;
            x = centerX + Math.cos(angle) * 160;
            y = centerY + Math.sin(angle) * 160;
          } else if (node.type === "candidate") {
            const subList = rNodes.filter(n => n.type === "candidate");
            const idx = subList.findIndex(n => n.id === node.id);
            const angle = (idx / Math.max(1, subList.length)) * Math.PI * 2;
            x = centerX + Math.cos(angle) * 260;
            y = centerY + Math.sin(angle) * 260;
          } else {
            const angle = Math.random() * Math.PI * 2;
            x = centerX + Math.cos(angle) * 310;
            y = centerY + Math.sin(angle) * 310;
          }

          return { ...node, x, y };
        });

        setNodes(processedNodes);
        setLinks(rLinks);
        
        if (processedNodes.length > 0) {
          setSelectedNode(processedNodes.find(n => n.type === "job") || processedNodes[0]);
        }
      }
    } catch (err) {
      console.error("Error loading knowledge graph:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGraph();
  }, [dimensions.width, dimensions.height]);

  const getNodeColor = (type: string, isSelected: boolean) => {
    if (type === "job") return isSelected ? "fill-blue-600 stroke-blue-200" : "fill-blue-500 stroke-blue-100";
    if (type === "skill") return isSelected ? "fill-emerald-600 stroke-emerald-200" : "fill-emerald-500 stroke-emerald-100";
    if (type === "candidate") return isSelected ? "fill-indigo-600 stroke-indigo-200" : "fill-indigo-500 stroke-indigo-100";
    return isSelected ? "fill-amber-600 stroke-amber-200" : "fill-amber-500 stroke-amber-100"; // company
  };

  const getFilteredNodes = () => {
    if (!searchTerm) return nodes;
    const lowerS = searchTerm.toLowerCase();
    return nodes.filter(n => n.label.toLowerCase().includes(lowerS) || n.type.toLowerCase().includes(lowerS));
  };

  const getFilteredLinks = () => {
    const fNodes = getFilteredNodes();
    const ids = new Set(fNodes.map(n => n.id));
    return links.filter(l => ids.has(l.source) && ids.has(l.target));
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Intro info card */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1 bg-indigo-50 px-2 py-0.5 rounded text-indigo-700 text-[10px] uppercase tracking-wider font-mono font-bold">
              <GitFork className="h-3 w-3" />
              <span>D3 Interactive Atlas</span>
            </div>
            <h3 className="font-sans text-lg font-bold text-gray-950">
              Interactive Skill Competency Map
            </h3>
            <p className="text-xs text-gray-500 max-w-xl">
              Visualize connections mapping Job Description requirements to Candidates skills, showing employee history. Hover or click custom nodes for summaries.
            </p>
          </div>

          <button
            onClick={fetchGraph}
            className="flex items-center space-x-1.5 border border-gray-200 hover:bg-slate-100 text-gray-600 hover:text-black px-4 py-2 rounded-xl text-xs font-semibold select-none transition-all cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Rearrange nodes</span>
          </button>
        </div>

        {/* Local Search inside network */}
        <div className="max-w-sm">
          <input
            type="text"
            placeholder="Highlight name, skill, company type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center shadow-sm">
          <Loader2 className="h-6 w-6 text-indigo-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-gray-400">Constructing physical math constraints...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Visual SVG Container */}
          <div 
            ref={containerRef}
            className="lg:col-span-3 rounded-3xl border border-gray-200 bg-slate-900 min-h-[450px] relative overflow-hidden flex items-center justify-center p-2 shadow-inner"
          >
            <svg 
              width="100%" 
              height={dimensions.height}
              viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
              className="absolute inset-0 select-none cursor-grab active:cursor-grabbing"
            >
              {/* Draw connections first */}
              <g>
                {getFilteredLinks().map((link, idx) => {
                  const sNode = nodes.find(n => n.id === link.source);
                  const tNode = nodes.find(n => n.id === link.target);
                  if (!sNode || !tNode) return null;
                  const isTransferable = link.rel === "transferable";
                  return (
                    <line
                      key={`link-${idx}`}
                      x1={sNode.x}
                      y1={sNode.y}
                      x2={tNode.x}
                      y2={tNode.y}
                      stroke={isTransferable ? "#c084fc" : "#475569"}
                      strokeWidth={isTransferable ? 1.0 : 1.2}
                      strokeOpacity={isTransferable ? 0.6 : 0.4}
                      strokeDasharray={isTransferable ? "3,3" : undefined}
                    />
                  );
                })}
              </g>

              {/* Draw Node circles */}
              <g>
                {getFilteredNodes().map((node) => {
                  const isSelected = selectedNode?.id === node.id;
                  const innerRadius = node.type === "job" ? 11 : (node.type === "candidate" ? 9 : 6);
                  return (
                    <g 
                      key={node.id} 
                      transform={`translate(${node.x || 100}, ${node.y || 100})`}
                      onClick={() => setSelectedNode(node)}
                      className="cursor-pointer group"
                    >
                      {/* Interactive ring hover effect */}
                      <circle
                        r={innerRadius + 4}
                        fill="transparent"
                        className="group-hover:fill-white/10 transition-colors"
                      />

                      {/* Leadership Golden Ring */}
                      {node.isLeadership && (
                        <circle
                          r={innerRadius + 4}
                          fill="none"
                          stroke="#eab308"
                          strokeWidth={1.5}
                          className="animate-pulse"
                          strokeDasharray="2,2"
                        />
                      )}

                      {/* Hidden Gem Purple Ring */}
                      {node.isHiddenGem && (
                        <circle
                          r={innerRadius + 4}
                          fill="none"
                          stroke="#6366f1"
                          strokeWidth={1.5}
                          className="animate-pulse"
                        />
                      )}
                      
                      <circle
                        r={innerRadius}
                        className={`${getNodeColor(node.type, isSelected)} transition-all duration-200 stroke-2`}
                      />

                      {/* Labels */}
                      <text
                        y={innerRadius + 14}
                        textAnchor="middle"
                        fill={isSelected ? "#fff" : "#94a3b8"}
                        fontSize={8}
                        fontWeight={isSelected ? "bold" : "normal"}
                        className="pointer-events-none drop-shadow font-sans"
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* Custom overlays legends inside canvas */}
            <div className="absolute bottom-4 left-4 bg-slate-950/85 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-slate-800 text-[9px] flex flex-wrap gap-3 max-w-[90%] font-sans">
              <div className="flex items-center space-x-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500"></span>
                <span className="text-slate-300">Positions</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500"></span>
                <span className="text-slate-300">Candidates</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-slate-300">Skills</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                <span className="text-slate-300">Employers</span>
              </div>
              <div className="flex items-center space-x-1.5 border-l border-slate-800 pl-2">
                <span className="h-2.5 w-2.5 rounded-full border border-yellow-500 border-dashed animate-pulse"></span>
                <span className="text-slate-300">Leadership</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-indigo-400 animate-pulse"></span>
                <span className="text-slate-300">Hidden Gems</span>
              </div>
              <div className="flex items-center space-x-1.5 border-l border-slate-800 pl-2">
                <span className="h-1 w-3 bg-purple-500 border-b border-dashed"></span>
                <span className="text-slate-300">Transferable Skill Link</span>
              </div>
            </div>
          </div>

          {/* Details side block */}
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex items-center space-x-1.5 border-b border-gray-100 pb-3">
              <Info className="h-4 w-4 text-indigo-600" />
              <h4 className="text-xs font-bold text-gray-900 uppercase font-mono tracking-wider">Node Context</h4>
            </div>

            {selectedNode ? (
              <div className="space-y-5">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded capitalize bg-indigo-50 text-indigo-700">
                    {selectedNode.type}
                  </span>
                  <h5 className="text-sm font-bold text-gray-900 font-sans tracking-tight">
                    {selectedNode.label}
                  </h5>
                  {selectedNode.headline && (
                    <p className="text-[11px] text-gray-500 leading-normal font-sans">
                      {selectedNode.headline}
                    </p>
                  )}
                </div>

                <div className="text-xs text-gray-600 leading-relaxed font-sans space-y-4">
                  
                  {selectedNode.type === "candidate" && (
                    <div className="space-y-3.5">
                      {/* Badges */}
                      <div className="flex flex-wrap gap-1.5">
                        {selectedNode.isHiddenGem && (
                          <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100 text-[9px] font-bold flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5 text-indigo-600" /> Hidden Gem
                          </span>
                        )}
                        {selectedNode.isLeadership && (
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-100 text-[9px] font-bold flex items-center gap-1">
                            <Award className="w-2.5 h-2.5 text-amber-600" /> Leadership Core
                          </span>
                        )}
                      </div>

                      {/* Details block */}
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <div>
                            <span className="text-[9px] text-gray-400 block uppercase font-mono font-bold">Experience</span>
                            <span className="text-gray-800 font-semibold">{selectedNode.yearsOfExperience} years</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-gray-400 block uppercase font-mono font-bold">Current Company</span>
                            <span className="text-gray-800 font-semibold">{selectedNode.currentCompany}</span>
                          </div>
                        </div>
                      </div>

                      {/* Meters */}
                      <div className="space-y-2.5 pt-1">
                        <div>
                          <div className="flex justify-between text-[10px] mb-1 font-mono">
                            <span className="text-gray-400 uppercase font-bold">Recruitability Rating</span>
                            <span className="text-indigo-600 font-bold">{selectedNode.recruitability}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-indigo-600 rounded-full" 
                              style={{ width: `${selectedNode.recruitability}%` }}
                            ></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] mb-1 font-mono">
                            <span className="text-gray-400 uppercase font-bold">Career Growth Velocity</span>
                            <span className="text-emerald-600 font-bold">{selectedNode.growthPotential}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full" 
                              style={{ width: `${selectedNode.growthPotential}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>

                      {/* Transferable Skills */}
                      {selectedNode.transferableSkills && selectedNode.transferableSkills.length > 0 && (
                        <div className="space-y-1.5 pt-2">
                          <span className="text-[9px] text-gray-400 block uppercase font-mono font-bold">Transferable Cognitive Assets</span>
                          <div className="flex flex-wrap gap-1">
                            {selectedNode.transferableSkills.map((skill, idx) => (
                              <span key={idx} className="px-2 py-1 bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-mono rounded-lg">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedNode.type === "job" && (
                    <div className="space-y-3">
                      <p className="text-justify text-gray-500 text-[11px]">
                        This job node acts as the gravitational center for matching skills and candidates. Click candidate nodes linked to this position to evaluate role alignment.
                      </p>
                      <div className="bg-blue-50/30 p-3 rounded-xl border border-blue-100/50">
                        <span className="font-mono text-[9px] font-bold text-blue-600 uppercase">Core Standard</span>
                        <p className="text-[11px] font-semibold text-blue-900 mt-1">L5/L6 Senior Recruitment Standard</p>
                      </div>
                    </div>
                  )}

                  {selectedNode.type === "skill" && (
                    <div className="space-y-3">
                      <p className="text-justify text-gray-500 text-[11px]">
                        This node represents a hard skill or cognitive competency. Dotted purple connections highlight candidates with transferable proficiency.
                      </p>
                      <div className="bg-emerald-50/20 p-3 rounded-xl border border-emerald-100/50 space-y-1">
                        <span className="font-mono text-[9px] font-bold text-gray-400 uppercase font-bold">Signal Competency</span>
                        <p className="text-[11px] font-semibold text-emerald-800">Verified India Runs test standard</p>
                      </div>
                    </div>
                  )}

                  {selectedNode.type === "company" && (
                    <div className="space-y-3">
                      <p className="text-justify text-gray-500 text-[11px]">
                        Represents a corporate workplace or employer. Tracks historical talent flows and retention durations.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 leading-normal font-sans">
                Click any node on the interactive canvas to unpack real-time Career DNA metrics, leadership indicators, and transferable skills.
              </p>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
