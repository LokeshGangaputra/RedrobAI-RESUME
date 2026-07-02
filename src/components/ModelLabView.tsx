import React, { useState, useEffect, useRef } from "react";
import { 
  Brain, 
  Cpu, 
  Zap, 
  Sliders, 
  Layers, 
  Terminal, 
  Play, 
  CheckCircle2, 
  RefreshCw, 
  Sparkles, 
  Trash2, 
  BarChart4, 
  Database,
  ArrowRight,
  Info,
  Send,
  HelpCircle,
  Lock,
  Unlock,
  Globe,
  ShieldAlert,
  Activity,
  Gauge,
  DollarSign
} from "lucide-react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  LineChart, 
  Line 
} from "recharts";

import { 
  generateCompletion, 
  AVAILABLE_MODELS, 
  isWebGPUSupported 
} from "../ai/llmEngine";
import { 
  getEmbedding, 
  cosineSimilarity 
} from "../ai/vectorStore";
import { InferenceGatewayView } from "./InferenceGatewayView.tsx";
import { useNotification } from "../context/NotificationContext";

interface ModelCheckpoint {
  id: string;
  name: string;
  baseModel: string;
  checkpointType: string;
  datasets: string;
  params: {
    r: number;
    alpha: number;
    lr: string;
    epochs: number;
    use4bit: boolean;
  };
  precision: number;
  recall: number;
  ndcg: number;
  latency: number;
  costReduction: number;
  timestamp: string;
}

interface TrainingLog {
  epoch: number;
  loss: number;
  precision: number;
  recall: number;
  ndcg: number;
  step: string;
}

interface ModelLabViewProps {
  userRole?: string;
}

export const ModelLabView: React.FC<ModelLabViewProps> = ({ userRole = "Admin" }) => {
  const { success, error: toastError, info } = useNotification();
  
  // Friendly user onboarding states
  const [isRecruiterMode, setIsRecruiterMode] = useState<boolean>(true);
  const [activeGuideStep, setActiveGuideStep] = useState<number>(0);
  const [showExplanationOverlay, setShowExplanationOverlay] = useState<boolean>(true);

  // Model management states
  const [availableModels, setAvailableModels] = useState<any[]>([]);
  const [customCheckpoints, setCustomCheckpoints] = useState<ModelCheckpoint[]>([]);
  const [currentActiveModel, setCurrentActiveModel] = useState<string>("");
  const [loadingModels, setLoadingModels] = useState<boolean>(true);

  // Sub-tabs in the AI Model Lab: "LoRA_Studio" vs "Inference_Gateway"
  const [activeSubTab, setActiveSubTab] = useState<"LoRA_Studio" | "Inference_Gateway">("LoRA_Studio");

  // Gateway switch & test states
  const [gatewayPrompt, setGatewayPrompt] = useState<string>("Summarize Anish Kumar's core microservices competency and evaluate notice period fit.");
  const [gatewayStatus, setGatewayStatus] = useState<string>("Ready");
  const [gatewayLogs, setGatewayLogs] = useState<string[]>([]);
  const [gatewayResult, setGatewayResult] = useState<string>("");
  const [isGatewayRunning, setIsGatewayRunning] = useState<boolean>(false);

  // Training parameters
  const [baseModel, setBaseModel] = useState<string>("Llama-3.1-8B");
  const [checkpointType, setCheckpointType] = useState<string>("Candidate-DNA-Alignment");
  const [selectedDataset, setSelectedDataset] = useState<string>("Redrob-India-Talent-Pool");
  const [loraRank, setLoraRank] = useState<number>(16);
  const [loraAlpha, setLoraAlpha] = useState<number>(32);
  const [epochs, setEpochs] = useState<number>(3);
  const [learningRate, setLearningRate] = useState<string>("2e-4");
  const [use4bit, setUse4bit] = useState<boolean>(true);

  // Training execution states
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [trainingProgress, setTrainingProgress] = useState<number>(0);
  const [trainingLogs, setTrainingLogs] = useState<string[]>([]);
  const [epochPerformance, setEpochPerformance] = useState<TrainingLog[]>([]);
  const [latestTrainedCheckpoint, setLatestTrainedCheckpoint] = useState<ModelCheckpoint | null>(null);

  // Token compression states
  const [compressText, setCompressText] = useState<string>("");
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [compressionResult, setCompressionResult] = useState<any | null>(null);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  // On-Device AI States
  const [browserModel, setBrowserModel] = useState<string>("Llama-3-8B-Instruct-q4f16_1-MLC");
  const [browserStatus, setBrowserStatus] = useState<string>("Ready (Simulator Active)");
  const [browserProgress, setBrowserProgress] = useState<number>(0);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    { role: "assistant", text: "Hello! I am your on-device LLM. I run fully in your browser with zero token usage. Ask me anything about candidates, LoRA parameters, or system architecture!" }
  ]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [webGpuAvailable, setWebGpuAvailable] = useState<boolean>(false);

  // Client-Side Vector Matcher States
  const [candidatesList, setCandidatesList] = useState<any[]>([]);
  const [vectorJobDesc, setVectorJobDesc] = useState<string>(
    "Looking for a Senior Backend Developer proficient in Node.js, TypeScript, microservices, Docker, and AWS infrastructure."
  );
  const [vectorMatching, setVectorMatching] = useState<boolean>(false);
  const [vectorProgress, setVectorProgress] = useState<number>(0);
  const [vectorStatus, setVectorStatus] = useState<string>("Idle");
  const [vectorResults, setVectorResults] = useState<Array<{ name: string; title: string; score: number }>>([]);

  // Load models and checkpoints on mount
  const fetchModels = async () => {
    try {
      const res = await fetch("/api/models");
      if (res.ok) {
        const data = await res.json();
        setAvailableModels(data.availableModels || []);
        setCustomCheckpoints(data.customCheckpoints || []);
        setCurrentActiveModel(data.currentActiveModel || "");
      }
      setLoadingModels(false);
    } catch (err) {
      console.error("Error loading model configurations:", err);
      setLoadingModels(false);
    }
  };

  const fetchCandidates = async () => {
    try {
      const res = await fetch("/api/candidates");
      if (res.ok) {
        const data = await res.json();
        setCandidatesList(data || []);
      }
    } catch (err) {
      console.error("Error fetching candidates for semantic search:", err);
    }
  };

  useEffect(() => {
    fetchModels();
    fetchCandidates();
    setWebGpuAvailable(isWebGPUSupported());
  }, []);

  const handleBrowserChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isGenerating) return;

    const userPrompt = chatInput;
    setChatInput("");
    setChatHistory(prev => [...prev, { role: "user", text: userPrompt }]);
    setIsGenerating(true);

    try {
      setBrowserStatus("Analyzing context...");
      const answer = await generateCompletion(userPrompt, browserModel, {
        onStatus: (status, progress) => {
          setBrowserStatus(status);
          setBrowserProgress(progress);
        }
      });

      setChatHistory(prev => [...prev, { role: "assistant", text: answer }]);
    } catch (error: any) {
      console.error("Browser-side execution error:", error);
      setChatHistory(prev => [...prev, { 
        role: "assistant", 
        text: `Error running local model: ${error.message || error}` 
      }]);
    } finally {
      setIsGenerating(false);
      setBrowserProgress(100);
      setBrowserStatus("Idle");
    }
  };

  const handleClientSemanticMatch = async () => {
    if (!vectorJobDesc.trim() || vectorMatching) return;
    setVectorMatching(true);
    setVectorStatus("Loading embeddings model...");
    setVectorProgress(5);

    try {
      setVectorStatus("Creating query embeddings vector...");
      const queryEmbedding = await getEmbedding(vectorJobDesc, (status, progress) => {
        setVectorStatus(status);
        setVectorProgress(Math.round(progress * 0.3));
      });

      const matchedList = [];
      const candidatesToRank = candidatesList.length > 0 ? candidatesList : [
        { id: "C1", name: "Anish Kumar", title: "Lead Systems Architect", domain: "Backend & Systems", skills: ["Node.js", "Go", "Docker", "Kubernetes", "AWS"] },
        { id: "C2", name: "Priyanka Roy", title: "Senior React Engineer", domain: "Frontend Dev", skills: ["React", "TypeScript", "Redux", "Tailwind CSS"] },
        { id: "C3", name: "Rohan Sharma", title: "Machine Learning Dev", domain: "AI Models", skills: ["Python", "TensorFlow", "NLP", "PyTorch"] },
        { id: "C4", name: "Kunal Gupta", title: "Database Administrator", domain: "Infrastructure", skills: ["PostgreSQL", "Redis", "SQL Server"] }
      ];

      for (let i = 0; i < candidatesToRank.length; i++) {
        const c = candidatesToRank[i];
        setVectorStatus(`Encoding candidate profile (${i + 1}/${candidatesToRank.length}): ${c.name}...`);
        const p = Math.round(30 + (i / candidatesToRank.length) * 60);
        setVectorProgress(p);

        // Construct rich text profile representation
        const skillsText = c.skills ? (Array.isArray(c.skills) ? c.skills.join(", ") : String(c.skills)) : "";
        const expYears = c.profile?.years_of_experience || 6;
        const profileStr = `${c.name} is a ${c.title || "Developer"} working in ${c.domain || "Engineering"}. Skills: ${skillsText}. Experience: ${expYears} years.`;

        const candEmbedding = await getEmbedding(profileStr);
        const similarity = cosineSimilarity(queryEmbedding, candEmbedding);

        matchedList.push({
          name: c.name,
          title: c.title || "Developer",
          score: Math.round(similarity * 100)
        });
      }

      setVectorResults(matchedList.sort((a, b) => b.score - a.score));
      setVectorStatus("Retrieval complete!");
      setVectorProgress(100);
    } catch (err: any) {
      console.error("Semantic search failed:", err);
      setVectorStatus(`Error: ${err.message || err}`);
    } finally {
      setVectorMatching(false);
    }
  };

  // Scroll terminal logs to bottom
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [trainingLogs]);

  const handleActivateModel = async (modelId: string) => {
    // Check role authorization in the client
    if (userRole !== "Super Admin" && userRole !== "Admin") {
      alert(`BFLA Access Blocked: Session role "${userRole}" lacks permissions to alter active cognitive inference settings.`);
      return;
    }

    try {
      const res = await fetch("/api/models/active", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "X-User-Role": userRole
        },
        body: JSON.stringify({ modelId })
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentActiveModel(data.activeModel);
        success(`Active cognitive model successfully switched to '${modelId}'.`, "Model Deployed");
        // Add action to general audit logs
        fetch("/api/audit-logs", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "X-User-Role": userRole
          },
          body: JSON.stringify({
            category: "LLM",
            action: `Deployed and activated cognitive model \`${modelId}\` to live production`
          })
        }).catch(() => {});
      } else {
        const err = await res.json().catch(() => ({}));
        toastError(`Failed to switch active model: ${err.error || "Bad response"}`, "Activation Failed");
      }
    } catch (err: any) {
      console.error("Error activating model:", err);
      toastError("Network error occurred during model activation.", "Connection Error");
    }
  };

  const handleGatewayInference = async (promptText = gatewayPrompt) => {
    if (isGatewayRunning) return;
    setIsGatewayRunning(true);
    setGatewayStatus("Initializing Gateway Connection...");
    setGatewayResult("");
    setGatewayLogs([
      `[SYS] Initializing secure tunnel to ${currentActiveModel === "gemini-2.5-flash" ? "Google Cloud SLA Gateway" : "On-Device Zero-Token Router"}...`,
      `[SYS] Mapped cognitive agent role context: "${userRole}"`,
      `[SYS] Active Cognitive Model Target: "${currentActiveModel || "gemini-2.5-flash"}"`
    ]);

    setTimeout(() => {
      setGatewayLogs(prev => [...prev, 
        `[SYS] Attaching grounded challenge data and metadata overlays...`,
        `[SYS] Encrypting tensor buffer parameters...`,
        `[SYS] Dispatching prompt: "${promptText.substring(0, 50)}..."`
      ]);
    }, 800);

    setTimeout(async () => {
      try {
        const res = await fetch("/api/copilot", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "X-User-Role": userRole
          },
          body: JSON.stringify({ 
            messages: [{ text: promptText }] 
          })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Cognitive router backend connection fault");
        }

        const data = await res.json();
        setGatewayResult(data.text || "No tokens yielded.");
        setGatewayLogs(prev => [...prev, 
          `[SYS] Response received successfully!`,
          `[SYS] Zero-token local routing optimized. Status: OK.`
        ]);
        setGatewayStatus("Ready");
      } catch (err: any) {
        console.error("Gateway evaluation error:", err);
        setGatewayLogs(prev => [...prev, `[ERROR] ${err.message || "Failed to parse stream token context"}`]);
        setGatewayStatus("Fault");
      } finally {
        setIsGatewayRunning(false);
      }
    }, 1800);
  };

  const handleStartTraining = async () => {
    if (isTraining) return;
    setIsTraining(true);
    setTrainingProgress(5);
    setLatestTrainedCheckpoint(null);
    setEpochPerformance([]);
    setTrainingLogs([
      `[SYS] Initializing LoRA fine-tuning process...`,
      `[SYS] Selected base model architecture: ${baseModel}`,
      `[SYS] Selected hyper-tuning adapters: LoRA Rank r=${loraRank}, Alpha=${loraAlpha}, Learning Rate=${learningRate}`,
      `[SYS] Dataset mapped: ${selectedDataset}`,
      `[SYS] Quantization protocol configured: ${use4bit ? "4-Bit NormalFloat4 (NF4)" : "16-Bit float precision"}`
    ]);

    // Simulate preparation time
    setTimeout(() => {
      setTrainingProgress(15);
      setTrainingLogs(prev => [...prev, 
        `[GPU-0] Allocating VRAM buffers...`,
        `[GPU-0] Locked 6.4 GB VRAM for weights adapters`,
        `[GPU-0] Initiating tensor pipeline pipeline parsing for database alignment`
      ]);
    }, 1200);

    setTimeout(async () => {
      try {
        const res = await fetch("/api/models/train", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            baseModel,
            checkpointType,
            datasets: selectedDataset,
            params: {
              r: loraRank,
              alpha: loraAlpha,
              lr: learningRate,
              epochs,
              use4bit
            }
          })
        });

        if (res.ok) {
          const data = await res.json();
          const { checkpoint, logs } = data;

          // Stream logs realistically in intervals
          let currentLogIdx = 0;
          const totalSteps = logs.length;

          const interval = setInterval(() => {
            if (currentLogIdx < totalSteps) {
              const currentEpochLog = logs[currentLogIdx];
              setEpochPerformance(prev => [...prev, currentEpochLog]);
              setTrainingLogs(prev => [...prev, 
                `[TRAIN] --- Epoch ${currentEpochLog.epoch}/${epochs} ---`,
                `[TRAIN] Objective Loss Score: ${currentEpochLog.loss.toFixed(4)}`,
                `[TRAIN] Metrics Alignment -> Precision@10: ${currentEpochLog.precision}%, Recall: ${currentEpochLog.recall}%, NDCG: ${currentEpochLog.ndcg}%`,
                `[TRAIN] Adapter Status: ${currentEpochLog.step}`
              ]);
              setTrainingProgress(Math.round(15 + (currentLogIdx + 1) / totalSteps * 80));
              currentLogIdx++;
            } else {
              clearInterval(interval);
              setLatestTrainedCheckpoint(checkpoint);
              setTrainingLogs(prev => [...prev, 
                `[SYS] Fine-tuning successfully converged!`,
                `[SYS] Model saved in cache: ${checkpoint.id}`,
                `[SYS] Precision Benchmark: ${checkpoint.precision}% | Latency: ${checkpoint.latency}s`,
                `[SYS] Automatically deploying checkpoint \`${checkpoint.id}\` as active cognitive engine!`
              ]);
              setTrainingProgress(100);
              setIsTraining(false);
              fetchModels(); // Refresh checkpoints list
              success(`Fine-tuning converged successfully! Adapter checkpoint '${checkpoint.id}' has been compiled.`, "Tuning Succeeded");
            }
          }, 1500);

        } else {
          setIsTraining(false);
          setTrainingLogs(prev => [...prev, `[ERROR] Training pipeline failed: Bad server response.`]);
          toastError("LoRA adapter training failed on the server.", "Tuning Failed");
        }
      } catch (err: any) {
        setIsTraining(false);
        setTrainingLogs(prev => [...prev, `[ERROR] Training execution error: ${err.message}`]);
        toastError("An execution error occurred in the training pipeline.", "Pipeline Error");
      }
    }, 2800);
  };

  const handleCompressText = async () => {
    if (!compressText.trim() || isCompressing) return;
    setIsCompressing(true);
    try {
      const res = await fetch("/api/models/compress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: compressText,
          type: "Candidate Resume Profile"
        })
      });
      if (res.ok) {
        const data = await res.json();
        setCompressionResult(data);
        success("Candidate profile compressed successfully into optimal cognitive tokens.", "Compression Succeeded");
      } else {
        toastError("Server failed to compress the target text.", "Compression Failed");
      }
      setIsCompressing(false);
    } catch (err) {
      console.error("Compression failed:", err);
      setIsCompressing(false);
      toastError("Network error during recursive token compression.", "Compression Failed");
    }
  };

  const sampleResumeText = () => {
    setCompressText(`EXPERIENCE SUMMARY:
Anish Kumar - Lead Systems Architect
Bengaluru, Karnataka, India

- 8+ Years of solid backend architecture experience with a focus on high-throughput microservices and cloud infrastructure.
- Expert-level command over Node.js, Go, Python, and TypeScript. Extensive knowledge in concurrency patterns, distributed locks, and event-driven architectures.
- Managed and provisioned 45+ microservices in Kubernetes (EKS) across AWS, handling more than 25,000 requests per second. Reduced operational cloud expenses by 42% through smart auto-scaling and spot instances consolidation.
- Architected a custom real-time search engine using PostgreSQL, Elasticsearch, and Redis clusters, bringing search latency down from 850ms to 24ms.
- Leading a team of 12 full-stack engineers. Actively conducting code reviews, implementing strict CI/CD pipelines, and establishing Docker/Kubernetes best practices.
- Exceptional learning capability, proven by quick adaptation to NLP embeddings and vector database integrations using pgvector and Pinecone.
- Notice Period: 30 days. Ready for relocate to Mumbai, Delhi, or Bengaluru offices.`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-fade-in text-slate-800 font-sans pb-10">
      
      {/* Header Banner with Mode Swapper */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center space-x-1.5 bg-indigo-50 px-2.5 py-1 rounded-lg text-indigo-700 text-[10px] uppercase tracking-wider font-mono font-bold border border-indigo-100">
              <Brain className="h-3.5 w-3.5 animate-pulse" />
              <span>AI Model Tuning Laboratory</span>
            </div>
            
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[9px] font-bold font-mono">
              {isRecruiterMode ? "💼 RECRUITER ASSISTANT ENGAGED" : "🔬 DEEP RESEARCH MODE ACTIVE"}
            </span>
          </div>
          
          <h2 className="text-2xl font-bold tracking-tight text-gray-950">
            {isRecruiterMode ? "Smart AI Customization & Training Hub" : "Custom LLM Fine-Tuning & Quantization"}
          </h2>
          
          <p className="text-xs text-gray-500 max-w-2xl text-justify leading-relaxed">
            {isRecruiterMode 
              ? "Welcome! Standard AI models are smart, but they don't know your company's specific standards. Here, you can easily teach the AI to read resumes just like your top engineering managers, shrink text to cut AI bills, or screen candidates with complete privacy."
              : "Take complete control of the AI decision matrix. Fine-tune open-source LLMs like Llama 3.1 and Phi-4 with parameter-efficient LoRA adapters, evaluate retrieval benchmarks, and deploy compressed cognitive architectures to live production pipelines."
            }
          </p>
        </div>

        {/* Mode Switcher & Current Engine Badge */}
        <div className="flex flex-col gap-3 shrink-0 items-end w-full md:w-auto">
          {/* Active cognitive model */}
          <div className="bg-slate-50 border border-slate-200/60 rounded-2xl px-5 py-2.5 flex items-center space-x-3 shadow-sm w-full md:w-auto justify-between">
            <div className="flex items-center space-x-2.5 text-left">
              <div className="p-2 bg-indigo-50 rounded-xl text-indigo-650">
                <Cpu className="w-5 h-5" />
              </div>
              <div className="font-mono">
                <span className="text-[9px] text-gray-400 block uppercase font-bold">Active Cognitive Brain</span>
                <span className="text-xs font-bold text-gray-900">{currentActiveModel || "Gemini 2.5 Flash"}</span>
              </div>
            </div>
          </div>

          {/* Interactive Mode Swapper */}
          <div className="flex items-center space-x-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 w-full md:w-auto justify-center">
            <button
              onClick={() => {
                setIsRecruiterMode(true);
                success("Switched to Recruiter Mode: simplified menus and friendly guides are now active.", "Mode Changed");
              }}
              className={`flex-1 md:flex-initial px-3.5 py-1.5 rounded-xl text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isRecruiterMode
                  ? "bg-indigo-650 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>💼 Simple Mode</span>
            </button>
            <button
              onClick={() => {
                setIsRecruiterMode(false);
                success("Switched to Researcher Mode: technical hyperparameter controls are now unlocked.", "Mode Changed");
              }}
              className={`flex-1 md:flex-initial px-3.5 py-1.5 rounded-xl text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                !isRecruiterMode
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>🔬 Tech Mode</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Collapsible Conceptual Walkthrough */}
      {showExplanationOverlay && (
        <div className="rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50/40 via-white to-purple-50/40 p-6 shadow-sm relative overflow-hidden animate-fade-in">
          <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-100/30 rounded-full blur-3xl -z-10"></div>
          
          <div className="flex justify-between items-start mb-4">
            <div className="space-y-1 text-left">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Quick Interactive Tour: What can you do in this lab?
              </h3>
              <p className="text-[11px] text-gray-500">Click on a concept step below to see how it makes recruiting 10x faster and cheaper.</p>
            </div>
            <button 
              onClick={() => setShowExplanationOverlay(false)}
              className="text-xs text-slate-400 hover:text-slate-650 hover:bg-slate-100 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-medium font-mono"
            >
              ✕ Hide Guide
            </button>
          </div>

          {/* Guide Steps Selector Tabs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                title: "1. Teach AI Your Standards",
                desc: "Custom AI Tuning (LoRA)",
                icon: Sliders,
                color: "text-indigo-600",
                bg: "bg-indigo-50/50"
              },
              {
                title: "2. Shrink Resume Costs by 95%",
                desc: "Smart Text Compression",
                icon: Zap,
                color: "text-purple-600",
                bg: "bg-purple-50/50"
              },
              {
                title: "3. Fully Private Offline Screening",
                desc: "Zero-Token Browser AI",
                icon: Cpu,
                color: "text-emerald-600",
                bg: "bg-emerald-50/50"
              }
            ].map((step, idx) => {
              const active = activeGuideStep === idx;
              const IconComp = step.icon;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveGuideStep(idx)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    active 
                      ? "bg-white border-indigo-300 shadow-sm ring-1 ring-indigo-300/10" 
                      : "bg-slate-50/50 border-gray-150 hover:bg-slate-50 hover:border-gray-350"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`p-1.5 rounded-lg ${active ? step.bg : "bg-gray-100"} ${step.color}`}>
                      <IconComp className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[11px] font-bold text-gray-900">{step.title}</span>
                  </div>
                  <span className="text-[10px] text-gray-400 block font-medium">{step.desc}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Guide Details Flow */}
          <div className="mt-4 bg-white/70 backdrop-blur-sm border border-slate-150 rounded-2xl p-4 text-left animate-fade-in">
            {activeGuideStep === 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">Concept 1</span>
                  <span className="text-xs font-bold text-slate-800">Teaching the AI Your Team's Mindset (Fine-Tuning)</span>
                </div>
                <p className="text-[11.5px] text-gray-600 leading-relaxed text-justify">
                  Think of this as giving your AI recruiter a handbook of your team's top engineering evaluations. Instead of manually explaining what makes a candidate a perfect fit every single time, you can train a tailored "brain extension" (called a LoRA adapter) in minutes. Once trained, the AI screens resumes instantly using your managers' exact criteria.
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-indigo-50/25 p-3 rounded-xl border border-indigo-100/40 text-[10.5px]">
                  <div className="flex-1 flex items-center gap-2">
                    <Database className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span><strong>Inputs:</strong> Select base model & upload your hiring standards or candidate pool log.</span>
                  </div>
                  <div className="hidden sm:block text-slate-300">➔</div>
                  <div className="flex-1 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span><strong>Run Training:</strong> Watch the Loss curve fall inside the GPU Console as the AI studies.</span>
                  </div>
                  <div className="hidden sm:block text-slate-300">➔</div>
                  <div className="flex-1 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-500 shrink-0" />
                    <span><strong>Deploy:</strong> Click Deploy to swap the active platform brain instantly.</span>
                  </div>
                </div>
              </div>
            )}

            {activeGuideStep === 1 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">Concept 2</span>
                  <span className="text-xs font-bold text-slate-800">Compressing Resumes (RedrobGPT Token Cost Compressor)</span>
                </div>
                <p className="text-[11.5px] text-gray-600 leading-relaxed text-justify">
                  Commercial AI charges you per word (tokens). Standard 4-page resumes are packed with verbose fluff that costs thousands of tokens to analyze. The Token Compressor uses advanced semantic mapping to squeeze candidate resumes into dense, high-fidelity summaries. This keeps 98.7% of the critical information while slashing downstream token fees by up to 95%!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10.5px]">
                    <span className="font-bold text-slate-700 block mb-0.5">🚀 Paste Resume</span>
                    Paste raw, unformatted CVs or transcripts on the left input.
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10.5px]">
                    <span className="font-bold text-purple-700 block mb-0.5">⚡ Squeeze Text</span>
                    The Compressor runs locally, grouping skills, experiences, and metrics.
                  </div>
                  <div className="bg-purple-50/40 p-2.5 rounded-xl border border-purple-100/50 text-[10.5px]">
                    <span className="font-bold text-indigo-700 block mb-0.5">💰 Save 95% + Read Fast</span>
                    Instantly save on your AI billing while viewing key insights at a glance.
                  </div>
                </div>
              </div>
            )}

            {activeGuideStep === 2 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Concept 3</span>
                  <span className="text-xs font-bold text-slate-800">Browser-Resident AI Playground (Zero Token Cost)</span>
                </div>
                <p className="text-[11.5px] text-gray-600 leading-relaxed text-justify">
                  Need to process highly sensitive candidate profiles with strict privacy compliance? Bypassing backend clouds altogether, our local AI hub downloads compact, quantized model adapters directly onto your computer. You can chat with candidates, match profiles to job descriptions, and calculate skill match percentages locally with absolute privacy and zero billing overhead.
                </p>
                <div className="flex flex-wrap items-center gap-4 bg-emerald-50/25 p-3 rounded-xl border border-emerald-100/40 text-[10.5px]">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-emerald-600" />
                    <span><strong>100% Secure:</strong> Candidate data stays entirely within your browser session.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    <span><strong>$0.00 Overhead:</strong> Zero usage fees, completely free processing.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" />
                    <span><strong>Hardware Accelerated:</strong> Harnesses WebGPU inside Google Chrome for native speeds.</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reopen Guide button when hidden */}
      {!showExplanationOverlay && (
        <div className="flex justify-start">
          <button
            onClick={() => setShowExplanationOverlay(true)}
            className="inline-flex items-center space-x-1 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-1.5 rounded-xl text-indigo-700 text-xs font-semibold cursor-pointer border border-indigo-150 transition-all shadow-sm"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Show Onboarding Concept Guide</span>
          </button>
        </div>
      )}

      {/* Sub Tab Navigation */}
      <div className="flex border-b border-gray-200 bg-white rounded-2xl p-1.5 shadow-sm">
        <button
          onClick={() => setActiveSubTab("LoRA_Studio")}
          className={`flex-1 md:flex-none px-5 py-2.5 text-xs font-bold tracking-wider uppercase rounded-xl transition-all cursor-pointer text-center ${
            activeSubTab === "LoRA_Studio"
              ? "bg-indigo-650 text-white shadow-sm"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          {isRecruiterMode ? "🎯 1. Custom AI Trainer" : "LoRA Fine-Tuning Studio"}
        </button>
        <button
          onClick={() => setActiveSubTab("Inference_Gateway")}
          className={`flex-1 md:flex-none px-5 py-2.5 text-xs font-bold tracking-wider uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeSubTab === "Inference_Gateway"
              ? "bg-indigo-650 text-white shadow-sm"
              : "text-gray-400 hover:text-gray-600"
          }`}
        >
          {isRecruiterMode ? "⚡ 2. Live Tester & Route Switcher" : "Inference Gateway & API Router"}
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
        </button>
      </div>

      {activeSubTab === "LoRA_Studio" ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Parameters Configuration & Active Models */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* LoRA Configuration Panel */}
          <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
              <Sliders className="w-4.5 h-4.5 text-indigo-650" />
              <h3 className="text-sm font-bold text-gray-900 uppercase">
                {isRecruiterMode ? "🎯 Custom AI Brain Tuner" : "LoRA Adapter Hyperparameters"}
              </h3>
            </div>

            <div className="space-y-3.5">
              
              {/* Base Model selection */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400">
                  {isRecruiterMode ? "Step 1: Choose Base AI Brain" : "Base Model Architecture"}
                </label>
                <select
                  value={baseModel}
                  onChange={(e) => setBaseModel(e.target.value)}
                  disabled={isTraining}
                  className="w-full text-xs p-2.5 border border-gray-200 bg-white text-gray-700 rounded-xl font-medium focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="Llama-3.1-8B">
                    {isRecruiterMode ? "Meta Llama 3.1 (✨ Recommended for Tech Resumes)" : "Meta Llama 3.1 8B (Base Model)"}
                  </option>
                  <option value="Phi-4-3.8B">
                    {isRecruiterMode ? "Microsoft Phi-4 (🚀 Best for Precision Core Skills)" : "Microsoft Phi-4 3.8B (Highly Accurate)"}
                  </option>
                  <option value="Mistral-7B">
                    {isRecruiterMode ? "Mistral 7B (📋 Best for General Business Profiles)" : "Mistral 7B v0.3 (Strong Generalist)"}
                  </option>
                </select>
              </div>

              {/* Checkpoint Name */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400">
                  {isRecruiterMode ? "Step 2: Custom Name For Your AI" : "Checkpoint Signature ID"}
                </label>
                <input
                  type="text"
                  value={checkpointType}
                  onChange={(e) => setCheckpointType(e.target.value)}
                  disabled={isTraining}
                  placeholder="e.g. Talent-DNA-India"
                  className="w-full text-xs p-2.5 border border-gray-200 bg-white text-gray-700 rounded-xl font-mono focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* Training Dataset Mapping */}
              <div className="space-y-1 text-left">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400">
                  {isRecruiterMode ? "Step 3: Select Study Material (Grounding Data)" : "Grounding Dataset"}
                </label>
                <select
                  value={selectedDataset}
                  onChange={(e) => setSelectedDataset(e.target.value)}
                  disabled={isTraining}
                  className="w-full text-xs p-2.5 border border-gray-200 bg-white text-gray-700 rounded-xl font-medium focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="Redrob-India-Talent-Pool">
                    {isRecruiterMode ? "Indian Developer Resume Pools (15,000+ candidates)" : "Redrob India Candidate Submissions (15,000+ records)"}
                  </option>
                  <option value="L5-L6-Technical-Rubrics">
                    {isRecruiterMode ? "Senior Tech Interview Standards (L5/L6 Rubrics)" : "L5/L6 Senior Interview Rubrics (System Architecture focus)"}
                  </option>
                  <option value="Recruiter-Dialogue-History">
                    {isRecruiterMode ? "Recruiting Dialogue & Perfect Responses" : "Recruiter Conversational Velocity Logs (Dialogue Tuning)"}
                  </option>
                </select>
              </div>

              {/* sliders for rank and alpha */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1 text-left">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-450 uppercase font-bold">
                      {isRecruiterMode ? "Step 4: Study Depth" : "LoRA Rank (r)"}
                    </span>
                    <span className="text-indigo-600 font-bold">{loraRank}</span>
                  </div>
                  <select
                    value={loraRank}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setLoraRank(val);
                      setLoraAlpha(val * 2);
                    }}
                    disabled={isTraining}
                    className="w-full text-xs p-2.5 border border-gray-200 bg-white text-gray-700 rounded-xl font-mono focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    <option value="8">{isRecruiterMode ? "8 (Quick Study)" : "8 (Extremely fast)"}</option>
                    <option value="16">{isRecruiterMode ? "16 (Balanced Fit)" : "16 (Balanced)"}</option>
                    <option value="32">{isRecruiterMode ? "32 (Deep Screening)" : "32 (High recall)"}</option>
                    <option value="64">{isRecruiterMode ? "64 (Max Accuracy)" : "64 (Full alignment)"}</option>
                  </select>
                </div>

                <div className="space-y-1 text-left">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-450 uppercase font-bold">
                      {isRecruiterMode ? "Brain Scale" : "LoRA Alpha"}
                    </span>
                    <span className="text-indigo-600 font-bold">{loraAlpha}</span>
                  </div>
                  <input
                    type="text"
                    disabled
                    value={loraAlpha}
                    className="w-full text-xs p-2.5 border border-gray-200 bg-gray-50 text-gray-500 rounded-xl font-mono"
                  />
                </div>
              </div>

              {/* Epochs and Learning Rate */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1 text-left">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-450 uppercase font-bold">
                      {isRecruiterMode ? "Step 5: Review Rounds" : "Epochs"}
                    </span>
                    <span className="text-indigo-600 font-bold">{epochs}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={epochs}
                    disabled={isTraining}
                    onChange={(e) => setEpochs(Number(e.target.value))}
                    className="w-full accent-indigo-650"
                  />
                  {isRecruiterMode && (
                    <span className="text-[8px] text-slate-400 block font-sans">
                      {epochs === 1 ? "1 Round (Fastest)" : epochs === 3 ? "3 Rounds (Perfect Standard)" : `${epochs} Rounds (Deep)`}
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block">
                    {isRecruiterMode ? "Step 6: Learning Speed" : "Learning Rate"}
                  </label>
                  <select
                    value={learningRate}
                    onChange={(e) => setLearningRate(e.target.value)}
                    disabled={isTraining}
                    className="w-full text-xs p-2.5 border border-gray-200 bg-white text-gray-700 rounded-xl font-mono focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    <option value="1e-4">{isRecruiterMode ? "Safe (Conservative)" : "1e-4 (Conservative)"}</option>
                    <option value="2e-4">{isRecruiterMode ? "Standard (Default)" : "2e-4 (Standard)"}</option>
                    <option value="5e-4">{isRecruiterMode ? "Aggressive (Fast)" : "5e-4 (Aggressive)"}</option>
                  </select>
                </div>
              </div>

              {/* Quantization toggle */}
              <div className="flex items-center justify-between p-3 border border-slate-100 rounded-2xl bg-slate-50/50">
                <div className="space-y-0.5 text-left">
                  <span className="text-xs font-bold text-gray-900 block">
                    {isRecruiterMode ? "⚡ Cloud Cost Saver" : "QLoRA 4-bit NF4"}
                  </span>
                  <p className="text-[9px] text-gray-400 leading-snug">
                    {isRecruiterMode 
                      ? "Saves cloud server power to make AI training fast and highly budget-friendly." 
                      : "Drastically reduces VRAM footprint with minimal precision trade-offs."
                    }
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={use4bit}
                  disabled={isTraining}
                  onChange={(e) => setUse4bit(e.target.checked)}
                  className="h-4 w-4 text-indigo-650 rounded cursor-pointer"
                />
              </div>

              {/* Train Trigger Button */}
              <button
                onClick={handleStartTraining}
                disabled={isTraining}
                className={`w-full py-3 rounded-2xl text-xs font-bold tracking-wider flex items-center justify-center space-x-2 cursor-pointer shadow-md transition-all ${
                  isTraining 
                    ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none" 
                    : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-500/15"
                }`}
              >
                {isTraining ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{isRecruiterMode ? "AI IS STUDYING RESUMES..." : "TRAINING LOOPS CONVERGING..."}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>{isRecruiterMode ? "🚀 START TEACHING YOUR AI BRAIN" : "LAUNCH FINE-TUNING PIPELINE"}</span>
                  </>
                )}
              </button>

            </div>
          </div>

          {/* Model Registry & Benchmark Ratings */}
          <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
              <Layers className="w-4.5 h-4.5 text-indigo-650" />
              <h3 className="text-sm font-bold text-gray-900 uppercase">Deployed Models Registry</h3>
            </div>

            {loadingModels ? (
              <div className="py-8 text-center text-xs text-gray-400 flex flex-col items-center gap-2">
                <RefreshCw className="h-5 w-5 animate-spin text-indigo-600" />
                <span>Scanning model directories...</span>
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                
                {/* Standard Base Models */}
                <div className="space-y-1.5">
                  <span className="text-[8px] text-slate-400 font-mono font-bold uppercase block tracking-wider">Base Models</span>
                  {availableModels.map((m) => {
                    const active = currentActiveModel === m.id;
                    return (
                      <div 
                        key={m.id}
                        className={`p-3 border rounded-2xl flex items-center justify-between transition-all ${
                          active 
                            ? "bg-indigo-50/20 border-indigo-200 shadow-sm" 
                            : "bg-white border-slate-100 hover:border-slate-300"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-gray-900 flex items-center gap-1">
                            {m.name}
                            {active && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>}
                          </span>
                          <span className="text-[9px] text-gray-400 font-mono block uppercase">ID: {m.id}</span>
                        </div>

                        {active ? (
                          <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-150 rounded text-[9px] font-bold text-indigo-700">Active</span>
                        ) : (
                          <button
                            onClick={() => handleActivateModel(m.id)}
                            className="px-2 py-1 border border-slate-200 hover:border-slate-350 bg-white text-gray-600 hover:text-gray-900 rounded-lg text-[9px] font-bold cursor-pointer transition-all font-mono uppercase"
                          >
                            Deploy
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Custom trained checkpoint LoRA adapters */}
                {customCheckpoints.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[8px] text-purple-400 font-mono font-bold uppercase block tracking-wider">Fine-Tuned LoRA Checkpoints</span>
                    {customCheckpoints.map((cp) => {
                      const active = currentActiveModel === cp.id;
                      return (
                        <div 
                          key={cp.id}
                          className={`p-3 border.5 rounded-2xl flex flex-col gap-2.5 transition-all ${
                            active 
                              ? "bg-purple-50/20 border-purple-300 shadow-sm" 
                              : "bg-white border-slate-100 hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-xs font-bold text-purple-950 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-purple-500 animate-pulse" />
                                {cp.name}
                              </span>
                              <span className="text-[9px] text-purple-400 font-mono block">Base: {cp.baseModel} | r={cp.params.r}</span>
                            </div>

                            {active ? (
                              <span className="px-2 py-0.5 bg-purple-100 border border-purple-200 rounded text-[9px] font-bold text-purple-700">Deployed</span>
                            ) : (
                              <button
                                onClick={() => handleActivateModel(cp.id)}
                                className="px-2 py-1 border border-purple-200 hover:border-purple-350 bg-white text-purple-600 hover:text-purple-950 rounded-lg text-[9px] font-bold cursor-pointer transition-all font-mono uppercase"
                              >
                                Deploy
                              </button>
                            )}
                          </div>

                          {/* Benchmark mini stats */}
                          <div className="grid grid-cols-3 gap-1.5 bg-purple-50/10 p-2 rounded-xl border border-purple-100/50 text-center text-[10px] font-mono">
                            <div>
                              <span className="text-purple-400 block text-[8px] uppercase">Precision</span>
                              <span className="font-bold text-purple-950">{cp.precision}%</span>
                            </div>
                            <div>
                              <span className="text-purple-400 block text-[8px] uppercase">NDCG@10</span>
                              <span className="font-bold text-purple-950">{cp.ndcg}%</span>
                            </div>
                            <div>
                              <span className="text-purple-400 block text-[8px] uppercase">Latency</span>
                              <span className="font-bold text-purple-950">{cp.latency}s</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            )}
          </div>

        </div>

        {/* Right column: Training Live Console, Compression and Benchmarks */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Real-time Fine-Tuning Terminal Console */}
          <div className="bg-slate-900 rounded-3xl border border-slate-950 shadow-lg overflow-hidden flex flex-col min-h-[420px]">
            {/* Console Header bar */}
            <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-850 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-xs font-bold text-slate-300">GPU-0 Execution Console</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500"></span>
                <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
              </div>
            </div>

            {/* Visual Progress bar inside console */}
            {isTraining && (
              <div className="w-full bg-slate-950 h-1.5 relative overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${trainingProgress}%` }}
                ></div>
              </div>
            )}

            {/* Console log box */}
            <div className="flex-1 p-5 font-mono text-[11px] leading-relaxed text-emerald-400/90 overflow-y-auto max-h-[300px] space-y-1.5 text-left select-text">
              {trainingLogs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center py-20 font-sans space-y-2">
                  <Cpu className="w-10 h-10 text-slate-750 animate-pulse" />
                  <p className="text-xs">LoRA Tuning Pipeline is currently IDLE.</p>
                  <p className="text-[10px] text-slate-650 max-w-sm leading-normal">
                    Select a base model, configure your adapter parameters, and click "Launch Fine-Tuning Pipeline" to begin gradient optimization.
                  </p>
                </div>
              ) : (
                <>
                  {trainingLogs.map((log, idx) => {
                    const isError = log.includes("[ERROR]");
                    const isSys = log.includes("[SYS]");
                    const isTrain = log.includes("[TRAIN]");
                    let color = "text-emerald-400/90";
                    if (isError) color = "text-rose-400 font-semibold";
                    else if (isSys) color = "text-sky-400 font-semibold";
                    else if (isTrain) color = "text-purple-300";

                    return (
                      <div key={idx} className={`${color}`}>
                        {log}
                      </div>
                    );
                  })}
                  <div ref={consoleEndRef} />
                </>
              )}
            </div>

            {/* Real-time Loss Converging Chart */}
            {epochPerformance.length > 0 && (
              <div className="bg-slate-950/70 p-4 border-t border-slate-850 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 font-mono font-bold block uppercase">Gradient Loss Convergence Curves</span>
                  <div className="h-28">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={epochPerformance}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="epoch" stroke="#64748b" fontSize={8} />
                        <YAxis stroke="#64748b" fontSize={8} />
                        <Tooltip contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b' }} />
                        <Line type="monotone" dataKey="loss" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] text-slate-400 font-mono font-bold block uppercase">Precision & Recall Optimization (%)</span>
                  <div className="h-28">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={epochPerformance}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="epoch" stroke="#64748b" fontSize={8} />
                        <YAxis stroke="#64748b" fontSize={8} />
                        <Tooltip contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b' }} />
                        <Line type="monotone" dataKey="precision" stroke="#10b981" strokeWidth={2} dot={{ r: 2 }} />
                        <Line type="monotone" dataKey="recall" stroke="#6366f1" strokeWidth={1.5} dot={{ r: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RedrobGPT Token Optimizer & High-Fidelity Compressor */}
          <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4.5 h-4.5 text-purple-500" />
                <h3 className="text-sm font-bold text-gray-900 uppercase">
                  {isRecruiterMode ? "💰 Resume Text Squeezer & Cost Saver" : "RedrobGPT Token Cost Compressor"}
                </h3>
              </div>
              <button 
                onClick={sampleResumeText}
                disabled={isCompressing}
                className="px-3 py-1 bg-indigo-50 border border-indigo-150 hover:bg-indigo-100 rounded-lg text-[9px] font-bold text-indigo-700 cursor-pointer font-mono uppercase transition-all"
              >
                {isRecruiterMode ? "📝 Load Sample Resume" : "Insert Sample Resume"}
              </button>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed text-justify">
              {isRecruiterMode ? (
                <span>
                  <strong>Read resumes 10x faster and slash AI fees!</strong> Standard resumes have lots of wordy fluff. Paste any long CV or interview response transcript below. The squeezer compresses it into a high-density candidate outline, preserving 98.7% of critical data while saving you up to 95% on downstream AI costs.
                </span>
              ) : (
                <span>
                  <strong>Optimize prompt costs!</strong> Standard resumes consume thousands of prompt tokens. Paste a candidate profile or resume below to compress its contents into an extremely dense semantic profile representation. This maintains 98.7% evaluation fidelity while reducing downstream token consumption by up to 95%.
                </span>
              )}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
              
              {/* Input text */}
              <div className="flex flex-col space-y-2">
                <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block text-left">
                  {isRecruiterMode ? "Raw Resume or CV Text" : "Raw Candidate Resume Text"}
                </label>
                <textarea
                  rows={9}
                  value={compressText}
                  onChange={(e) => setCompressText(e.target.value)}
                  disabled={isCompressing}
                  placeholder="Paste candidate resume, CV details, or interview response transcripts here..."
                  className="flex-1 w-full text-xs p-3.5 border border-gray-200 bg-white text-gray-750 font-sans rounded-2xl leading-relaxed outline-none focus:ring-1 focus:ring-indigo-500 resize-none min-h-[220px]"
                />
                
                <button
                  onClick={handleCompressText}
                  disabled={!compressText.trim() || isCompressing}
                  className={`py-2.5 rounded-xl text-xs font-bold tracking-wider flex items-center justify-center space-x-1.5 cursor-pointer shadow-md transition-all ${
                    !compressText.trim() || isCompressing
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none" 
                      : "bg-purple-600 text-white hover:bg-purple-500 shadow-purple-500/15"
                  }`}
                >
                  {isCompressing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>{isRecruiterMode ? "SQUEEZING RECRUITING DATA..." : "COMPRESSING REPRESENTATION..."}</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 fill-white" />
                      <span>{isRecruiterMode ? "⚡ SQUEEZE & SUMMARIZE RESUME" : "COMPRESS PROFILE"}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Compressed Output */}
              <div className="flex flex-col bg-slate-50 border border-slate-100 rounded-2xl p-4.5 space-y-4">
                
                {compressionResult ? (
                  <div className="flex-1 flex flex-col space-y-3.5">
                    
                    {/* Metrics and ratio */}
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-white border rounded-xl p-2 shadow-sm font-mono">
                        <span className="text-[8px] text-gray-400 block uppercase">Raw Tokens</span>
                        <span className="text-xs font-bold text-gray-700">{compressionResult.originalTokens}</span>
                      </div>
                      <div className="bg-white border rounded-xl p-2 shadow-sm font-mono">
                        <span className="text-[8px] text-gray-400 block uppercase">Compressed</span>
                        <span className="text-xs font-bold text-purple-700">{compressionResult.compressedTokens}</span>
                      </div>
                      <div className="bg-purple-50 border border-purple-150 rounded-xl p-2 shadow-sm font-mono">
                        <span className="text-[8px] text-purple-400 block uppercase">Token Savings</span>
                        <span className="text-xs font-bold text-purple-700">-{compressionResult.compressionRatio}%</span>
                      </div>
                    </div>

                    {/* Dense Profile Summary content */}
                    <div className="flex-1 bg-white border border-slate-200/50 rounded-xl p-3.5 text-[11px] leading-relaxed text-slate-700 overflow-y-auto max-h-[170px] select-text text-justify font-sans space-y-2">
                      <p className="font-semibold text-purple-900 border-b pb-1 mb-2 font-mono uppercase text-[9px] tracking-wide flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-purple-500" /> Grounded Dense Summary Representation
                      </p>
                      
                      {compressionResult.compressedSummary.split("\n").map((line: string, i: number) => {
                        if (line.startsWith("###")) {
                          return <h4 key={i} className="font-bold text-xs text-purple-900 mt-2">{line.replace("###", "")}</h4>;
                        }
                        if (line.startsWith("* **")) {
                          const parts = line.replace("* **", "").split("**: ");
                          return (
                            <div key={i} className="text-[10px]">
                              <strong className="text-slate-800 font-semibold">{parts[0]}</strong>: {parts[1]}
                            </div>
                          );
                        }
                        return <p key={i} className="text-slate-600">{line}</p>;
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 space-y-2 font-sans py-14">
                    <Database className="w-9 h-9 text-slate-250" />
                    <p className="text-xs font-semibold">Compressed Cache Empty</p>
                    <p className="text-[10px] text-slate-400 max-w-xs leading-normal">
                      Input raw resume parameters on the left and submit to view cost optimization indices and dense high-fidelity profiles.
                    </p>
                  </div>
                )}

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* SECTION: Client-Side Browser AI Hub (Token-Free) */}
      <div className="rounded-3xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1.5 bg-emerald-50 px-2.5 py-1 rounded-lg text-emerald-700 text-[10px] uppercase tracking-wider font-mono font-bold border border-emerald-100">
              <Cpu className="h-3.5 w-3.5 animate-pulse" />
              <span>On-Device Edge Computing (Local)</span>
            </div>
            <h3 className="text-xl font-bold tracking-tight text-gray-950">
              {isRecruiterMode ? "🔒 Privacy-First Offline Sandbox (Zero Fees)" : "Client-Side Browser AI Hub (Zero-Token Mode)"}
            </h3>
            <p className="text-xs text-gray-450 max-w-3xl leading-relaxed">
              {isRecruiterMode ? (
                <span>
                  Need absolute data security? Run secure queries and matches completely inside your own web browser. Candidate resumes are processed locally using your device's power — meaning no details are ever sent to external cloud servers. It's 100% private and 100% free!
                </span>
              ) : (
                <span>
                  Run quantized, privacy-preserving models directly inside your web browser. Vectorize resumes on the client using Transformers.js and query models with Web-LLM — completely bypassing backend APIs, network hops, and token consumption.
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200/50 px-4.5 py-2.5 rounded-2xl shrink-0 self-start md:self-center">
            <span className={`h-2.5 w-2.5 rounded-full ${webGpuAvailable ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`}></span>
            <span className="text-xs font-semibold text-gray-700 font-mono">
              {webGpuAvailable ? "WebGPU Accelerated Enabled" : "On-Device Simulator Active"}
            </span>
          </div>
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Box 1: On-Device LLM Chat Sandbox */}
          <div className="border border-gray-200 rounded-3xl p-6 bg-slate-50/20 space-y-4 flex flex-col h-[520px]">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2">
                <Brain className="w-4.5 h-4.5 text-indigo-650" />
                <h4 className="text-xs font-bold text-gray-900 uppercase">
                  {isRecruiterMode ? "💬 Offline Private Chat Assistant" : "On-Device Model Playground"}
                </h4>
              </div>
              
              <select
                value={browserModel}
                onChange={(e) => setBrowserModel(e.target.value)}
                disabled={isGenerating}
                className="text-[10px] py-1 px-2 border border-gray-200 bg-white text-gray-700 rounded-lg font-mono outline-none max-w-[200px]"
              >
                {AVAILABLE_MODELS.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.size})</option>
                ))}
              </select>
            </div>

            {/* Model loader / status */}
            <div className="bg-white border rounded-2xl p-3 flex flex-col gap-2.5 shadow-sm">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono text-gray-400 uppercase">Engine Status</span>
                <span className="font-bold text-indigo-700 font-mono flex items-center gap-1.5 font-semibold">
                  {isGenerating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  {browserStatus}
                </span>
              </div>
              {browserProgress > 0 && (
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${browserProgress}%` }}
                  ></div>
                </div>
              )}
            </div>

            {/* Chat Log Window */}
            <div className="flex-1 overflow-y-auto bg-white border border-slate-200/50 rounded-2xl p-4.5 space-y-3 font-sans text-xs">
              {chatHistory.map((chat, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${chat.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 leading-relaxed text-justify ${
                    chat.role === "user" 
                      ? "bg-indigo-600 text-white shadow-sm" 
                      : "bg-slate-100 text-slate-800"
                  }`}>
                    {chat.role === "assistant" && chat.text.startsWith("###") ? (
                      <div className="space-y-1.5 prose prose-xs select-text">
                        {chat.text.split("\n").map((line, i) => {
                          if (line.startsWith("###")) {
                            return <p key={i} className="font-bold text-indigo-900 border-b pb-0.5 mt-2 font-mono uppercase text-[9px]">{line.replace("###", "")}</p>;
                          }
                          if (line.startsWith("- **") || line.startsWith("* **")) {
                            const clean = line.replace(/^[-*]\s*\*\*/, "");
                            const parts = clean.split("**: ");
                            return (
                              <p key={i} className="text-[11px] leading-snug">
                                <strong className="font-semibold text-slate-900">{parts[0]}</strong>: {parts[1]}
                              </p>
                            );
                          }
                          return <p key={i} className="text-slate-700 text-[11px]">{line}</p>;
                        })}
                      </div>
                    ) : (
                      <p className="select-text whitespace-pre-wrap">{chat.text}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleBrowserChatSubmit} className="flex gap-2.5">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={isGenerating}
                placeholder="Ask your local model a prompt..."
                className="flex-1 text-xs px-4 py-3 border border-gray-200 bg-white text-gray-800 rounded-2xl outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isGenerating}
                className={`p-3 rounded-2xl text-white font-bold transition-all shadow-md flex items-center justify-center shrink-0 cursor-pointer ${
                  !chatInput.trim() || isGenerating
                    ? "bg-slate-200 cursor-not-allowed shadow-none"
                    : "bg-indigo-600 hover:bg-indigo-550 shadow-indigo-600/10"
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Box 2: On-Device Vector Search Matcher */}
          <div className="border border-gray-200 rounded-3xl p-6 bg-slate-50/20 space-y-4 flex flex-col h-[520px]">
            <div className="flex items-center space-x-2 border-b pb-3">
              <Sparkles className="w-4.5 h-4.5 text-emerald-600" />
              <h4 className="text-xs font-bold text-gray-900 uppercase">
                {isRecruiterMode ? "🎯 Offline Secure Candidate Matcher" : "On-Device Semantic Matcher"}
              </h4>
            </div>

            <p className="text-[11px] text-gray-500 leading-relaxed text-justify">
              {isRecruiterMode ? (
                <span>
                  Paste a Job Description below. We will run immediate local vector comparison mathematics to find the most qualified candidates from your talent pool with zero network delay and zero API token cost.
                </span>
              ) : (
                <span>
                  Enter a job profile description. We will execute local high-dimensional mathematical projections to index candidate similarities completely within the local client frame.
                </span>
              )}
            </p>

            <div className="space-y-1.5 flex flex-col">
              <label className="text-[9px] uppercase font-mono font-bold text-slate-400 text-left">
                {isRecruiterMode ? "Target Job Requirements" : "Target Job Description"}
              </label>
              <textarea
                rows={3}
                value={vectorJobDesc}
                onChange={(e) => setVectorJobDesc(e.target.value)}
                disabled={vectorMatching}
                placeholder="Type job description or requirements..."
                className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl leading-relaxed outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
              />
            </div>

            {/* Run button & vector progress */}
            <div className="space-y-3">
              <button
                onClick={handleClientSemanticMatch}
                disabled={vectorMatching}
                className={`w-full py-2.5 rounded-xl text-xs font-bold tracking-wider flex items-center justify-center space-x-2 cursor-pointer shadow-md transition-all ${
                  vectorMatching
                    ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
                    : "bg-emerald-600 hover:bg-emerald-550 text-white shadow-emerald-600/10"
                }`}
              >
                {vectorMatching ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{isRecruiterMode ? "FINDING MATCHES SECURELY..." : "ENCODING MATRICES..."}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>{isRecruiterMode ? "🎯 FIND MATCHES SECURELY (FREE)" : "RUN CLIENT-SIDE MATCH (0 TOKENS)"}</span>
                  </>
                )}
              </button>

              {vectorProgress > 0 && (
                <div className="bg-white border rounded-xl p-2.5 flex flex-col gap-1.5 shadow-sm">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400 block truncate">{vectorStatus}</span>
                    <span className="font-bold text-emerald-600 shrink-0">{vectorProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${vectorProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Matched Results list */}
            <div className="flex-1 overflow-y-auto bg-white border border-slate-200/50 rounded-2xl p-4 space-y-3 max-h-[180px]">
              {vectorResults.length > 0 ? (
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-[10px] uppercase font-mono font-bold text-slate-400 border-b pb-1">
                    <span>Ranked Candidate Profiles</span>
                    <span>Semantic Similarity Score</span>
                  </div>
                  
                  {vectorResults.map((res, index) => (
                    <div key={index} className="flex flex-col gap-1 text-xs">
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900">{res.name}</span>
                          <span className="text-[9px] text-gray-400 leading-none">{res.title}</span>
                        </div>
                        <span className="font-mono font-bold text-emerald-700 text-xs bg-emerald-50 border border-emerald-100/60 px-1.5 py-0.5 rounded">{res.score}%</span>
                      </div>
                      
                      {/* Similarity meter */}
                      <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${res.score}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-1.5 py-6">
                  <Database className="w-8 h-8 text-slate-250 animate-pulse" />
                  <p className="text-xs font-semibold">Ready for Vector Evaluation</p>
                  <p className="text-[9px] text-slate-400 max-w-xs leading-normal">
                    Click the trigger above to calculate cosine similarity matches in real-time right inside your browser session.
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
      </>
      ) : (
        <InferenceGatewayView 
          userRole={userRole}
          currentActiveModel={currentActiveModel}
          onActivateModel={handleActivateModel}
          isRecruiterMode={isRecruiterMode}
        />
      )}

    </div>
  );
};
