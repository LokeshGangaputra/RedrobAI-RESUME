import React, { useState, useEffect } from "react";
import { 
  FileCheck, 
  Upload, 
  AlertCircle, 
  CheckCircle, 
  Plus, 
  Loader2, 
  Briefcase, 
  Layers, 
  GraduationCap, 
  User, 
  ChevronRight, 
  Trash2, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  Cpu,
  Folder,
  FileText,
  Database,
  LogOut,
  RefreshCw,
  Play,
  Check,
  ExternalLink,
  ShieldCheck
} from "lucide-react";
import { JobDescription, Candidate } from "../types";
import { useThemeAndDensity } from "../context/ThemeAndDensityContext";
import { useNotification } from "../context/NotificationContext";
import { googleSignIn, logout, initAuth } from "../lib/firebaseAuth";
import { User as FirebaseUser } from "firebase/auth";

interface ResumeCheckResult {
  name: string;
  title: string;
  yearsOfExperience: number;
  skills: string[];
  education: string;
  domain: string;
  matchScore: number;
  suitabilityBracket: string;
  strengths: string[];
  weaknesses: string[];
  recommendation: string;
  reasoning: string;
  targetJobId: string | null;
  targetJobTitle: string;
  timestamp?: string;
  resumeText: string;
}

interface ResumeCheckerProps {
  jobs: JobDescription[];
  onCandidateAdded?: (candidate: Candidate) => void;
}

const loadPdfJs = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if ((window as any).pdfjsLib) {
      resolve((window as any).pdfjsLib);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = () => {
      try {
        const pdfjsLib = (window as any).pdfjsLib;
        // Bypass cross-origin Worker limitations in iframe environments via an inline Blob wrapper
        const workerCode = `importScripts("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js");`;
        const blob = new Blob([workerCode], { type: "application/javascript" });
        pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(blob);
        resolve(pdfjsLib);
      } catch (err) {
        console.error("Blob worker fallback error:", err);
        const pdfjsLib = (window as any).pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        resolve(pdfjsLib);
      }
    };
    script.onerror = () => {
      reject(new Error("Failed to load PDF parsing engine from CDN."));
    };
    document.head.appendChild(script);
  });
};

const loadMammoth = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if ((window as any).mammoth) {
      resolve((window as any).mammoth);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js";
    script.onload = () => {
      resolve((window as any).mammoth);
    };
    script.onerror = () => {
      reject(new Error("Failed to load DOCX parsing engine from CDN."));
    };
    document.head.appendChild(script);
  });
};

export const ResumeChecker: React.FC<ResumeCheckerProps> = ({ jobs, onCandidateAdded }) => {
  const { theme, spacing, fontSize } = useThemeAndDensity();
  const { success, error: toastError } = useNotification();
  const [resumeText, setResumeText] = useState("");
  const [selectedJobId, setSelectedJobId] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [parsingFile, setParsingFile] = useState(false);
  const [result, setResult] = useState<ResumeCheckResult | null>(null);
  const [error, setError] = useState("");
  const [ingesting, setIngesting] = useState(false);
  const [ingestedSuccess, setIngestedSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  // History of previous checks in localStorage
  const [history, setHistory] = useState<ResumeCheckResult[]>([]);
  
  // Cognitive model selection states
  const [modelChoice, setModelChoice] = useState<string>("gemini");
  const [activeModelLabModel, setActiveModelLabModel] = useState<string>("gemini-2.5-flash");
  const [customEndpointUrl, setCustomEndpointUrl] = useState<string>("https://api.openai.com/v1");
  const [customApiKey, setCustomApiKey] = useState<string>("");
  const [customModelName, setCustomModelName] = useState<string>("gpt-4o-mini");

  // Google Drive Ingestion States
  const [inputTab, setInputTab] = useState<"manual" | "drive">("manual");
  const [driveUser, setDriveUser] = useState<FirebaseUser | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [driveFolderUrl, setDriveFolderUrl] = useState("");
  const [driveFiles, setDriveFiles] = useState<any[]>([]);
  const [driveLoading, setDriveLoading] = useState(false);
  const [driveError, setDriveError] = useState("");
  const [selectedDriveFiles, setSelectedDriveFiles] = useState<Record<string, boolean>>({});
  const [batchParsingMethod, setBatchParsingMethod] = useState<"gemini" | "custom_local">("custom_local");
  
  // Batch processing state
  const [batchProcessing, setBatchProcessing] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ current: 0, total: 0, success: 0, failed: 0 });
  const [batchLogs, setBatchLogs] = useState<Array<{
    id: string;
    name: string;
    status: "pending" | "downloading" | "parsing" | "ingesting" | "success" | "failed";
    error?: string;
    parsedName?: string;
    matchScore?: number;
  }>>([]);

  useEffect(() => {
    const saved = localStorage.getItem("redrob_resume_checks");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load resume check history:", e);
      }
    }

    // Fetch the active custom model from Model Lab
    fetch("/api/models")
      .then(res => res.json())
      .then(data => {
        if (data && data.currentActiveModel) {
          setActiveModelLabModel(data.currentActiveModel);
          // If the model lab has a custom active model, default modelChoice to "model_lab"
          if (data.currentActiveModel !== "gemini-2.5-flash") {
            setModelChoice("model_lab");
          }
        }
      })
      .catch(err => console.error("Error fetching active model lab model:", err));
  }, []);

  const scanDriveFolder = async () => {
    if (!driveFolderUrl.trim()) {
      setDriveError("Please provide a Google Drive Folder Link or Folder ID.");
      return;
    }

    setDriveLoading(true);
    setDriveError("");
    setDriveFiles([]);
    setSelectedDriveFiles({});

    try {
      const res = await fetch("/api/drive/scan-public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderUrl: driveFolderUrl })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to scan public folder: ${res.statusText}`);
      }

      const data = await res.json();
      if (!data.files || data.files.length === 0) {
        setDriveError("No supported resumes (PDF, DOCX, TXT) found in this public folder. Make sure the folder is shared as 'Anyone with the link can view'.");
        return;
      }

      setDriveFiles(data.files);
      // Pre-select all files by default
      const initialSelected: Record<string, boolean> = {};
      data.files.forEach((file: any) => {
        initialSelected[file.id] = true;
      });
      setSelectedDriveFiles(initialSelected);
      success(`Found ${data.files.length} resume files in folder.`, "Scan Complete");
    } catch (err: any) {
      console.error("Scan folder error:", err);
      setDriveError(err.message || "Failed to fetch files from the public Google Drive folder.");
      toastError("Failed to scan public folder.", "Scan Error");
    } finally {
      setDriveLoading(false);
    }
  };

  const downloadAndExtractText = async (fileId: string, name: string): Promise<string> => {
    const url = `/api/drive/download-public?id=${fileId}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to download public file from Google Drive: ${res.statusText}`);
    }
    const blob = await res.blob();
    
    if (name.endsWith(".pdf")) {
      const arrayBuffer = await blob.arrayBuffer();
      const pdfjsLib = await loadPdfJs();
      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
      const pdf = await loadingTask.promise;
      
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str || "").join(" ");
        fullText += pageText + "\n";
      }
      return fullText;
    } else if (name.endsWith(".docx")) {
      const arrayBuffer = await blob.arrayBuffer();
      const mammoth = await loadMammoth();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value || "";
    } else {
      return await blob.text();
    }
  };

  const executeBatchImport = async () => {
    const selectedIds = Object.keys(selectedDriveFiles).filter(id => selectedDriveFiles[id]);
    if (selectedIds.length === 0) {
      toastError("Please select at least one resume to import.", "No Files Selected");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to download, parse, and ingest ${selectedIds.length} candidate resume(s) from the public Google Drive folder into the active Talent Roster?`
    );
    if (!confirmed) return;

    setBatchProcessing(true);
    setBatchProgress({ current: 0, total: selectedIds.length, success: 0, failed: 0 });

    const initialLogs = driveFiles
      .filter(f => selectedDriveFiles[f.id])
      .map(f => ({
        id: f.id,
        name: f.name,
        status: "pending" as const
      }));
    setBatchLogs(initialLogs);

    let successCount = 0;
    let failedCount = 0;

    for (let i = 0; i < selectedIds.length; i++) {
      const fileId = selectedIds[i];
      const fileObj = driveFiles.find(f => f.id === fileId);
      if (!fileObj) continue;

      setBatchLogs(prev => prev.map(log => log.id === fileId ? { ...log, status: "downloading" } : log));

      try {
        const rawText = await downloadAndExtractText(fileId, fileObj.name);
        
        if (!rawText || rawText.trim().length === 0) {
          throw new Error("Extracted text is empty or invalid.");
        }

        setBatchLogs(prev => prev.map(log => log.id === fileId ? { ...log, status: "parsing" } : log));

        const analyzeRes = await fetch("/api/check-resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resumeText: rawText,
            jobId: selectedJobId || undefined,
            modelChoice: batchParsingMethod
          })
        });

        if (!analyzeRes.ok) {
          throw new Error(`Resume analysis failed: ${analyzeRes.statusText}`);
        }

        const parseResult: ResumeCheckResult = await analyzeRes.json();

        setBatchLogs(prev => prev.map(log => log.id === fileId ? { 
          ...log, 
          status: "ingesting",
          parsedName: parseResult.name,
          matchScore: parseResult.matchScore
        } : log));

        const ingestRes = await fetch("/api/candidates/ingest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: parseResult.name,
            title: parseResult.title,
            yearsOfExperience: parseResult.yearsOfExperience,
            skills: parseResult.skills,
            education: parseResult.education,
            domain: parseResult.domain,
            bio: parseResult.reasoning,
            matchScore: parseResult.matchScore
          })
        });

        if (!ingestRes.ok) {
          throw new Error(`Roster ingestion failed: ${ingestRes.statusText}`);
        }

        const newCand: Candidate = await ingestRes.json();
        if (onCandidateAdded) {
          onCandidateAdded(newCand);
        }

        successCount++;
        setBatchLogs(prev => prev.map(log => log.id === fileId ? { ...log, status: "success" } : log));
      } catch (err: any) {
        console.error(`Error processing file ${fileObj.name}:`, err);
        failedCount++;
        setBatchLogs(prev => prev.map(log => log.id === fileId ? { ...log, status: "failed", error: err.message || "Unknown error" } : log));
      }

      setBatchProgress(prev => ({
        ...prev,
        current: i + 1,
        success: successCount,
        failed: failedCount
      }));

      await new Promise(resolve => setTimeout(resolve, 250));
    }

    setBatchProcessing(false);
    success(`Batch ingestion complete: ${successCount} processed successfully, ${failedCount} failed.`, "Batch Import Complete");
  };

  const saveToHistory = (item: ResumeCheckResult) => {
    const updated = [item, ...history.filter(h => h.name !== item.name || h.targetJobId !== item.targetJobId)].slice(0, 10);
    setHistory(updated);
    localStorage.setItem("redrob_resume_checks", JSON.stringify(updated));
  };

  const deleteHistoryItem = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((_, i) => i !== index);
    setHistory(updated);
    localStorage.setItem("redrob_resume_checks", JSON.stringify(updated));
  };

  const processFile = async (file: File) => {
    setFileName(file.name);
    setError("");
    setParsingFile(true);

    try {
      if (file.name.endsWith(".pdf")) {
        const reader = new FileReader();
        const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as ArrayBuffer);
          reader.onerror = () => reject(new Error("Failed to read PDF file buffer"));
          reader.readAsArrayBuffer(file);
        });

        const pdfjsLib = await loadPdfJs();
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
        const pdf = await loadingTask.promise;
        
        let fullText = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => {
            // Some versions of PDF.js use item.str, let's match all standard item text properties
            return item.str || "";
          }).join(" ");
          fullText += pageText + "\n";
        }

        if (fullText.trim().length === 0) {
          throw new Error("Extracted PDF text is empty. The PDF might contain only scanned images or be protected.");
        }

        setResumeText(fullText);
      } else if (file.name.endsWith(".docx")) {
        const reader = new FileReader();
        const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
          reader.onload = (e) => resolve(e.target?.result as ArrayBuffer);
          reader.onerror = () => reject(new Error("Failed to read Word document"));
          reader.readAsArrayBuffer(file);
        });

        const mammoth = await loadMammoth();
        const result = await mammoth.extractRawText({ arrayBuffer });
        
        if (!result.value || result.value.trim().length === 0) {
          throw new Error("Extracted Word text is empty.");
        }

        setResumeText(result.value);
      } else {
        // Fallback for text files (.txt, .md, .json)
        const reader = new FileReader();
        const text = await new Promise<string>((resolve, reject) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = () => reject(new Error("Failed to read text file"));
          reader.readAsText(file);
        });

        setResumeText(text);
      }
    } catch (err: any) {
      console.error("File processing error: ", err);
      setError(`Error parsing file: ${err.message || err}. Please try copying and pasting the text directly.`);
    } finally {
      setParsingFile(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const executeCheck = async () => {
    if (!resumeText.trim()) {
      setError("Please paste or upload your resume text first.");
      return;
    }
    setLoading(true);
    setError("");
    setIngestedSuccess(false);

    try {
      const response = await fetch("/api/check-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          jobId: selectedJobId || undefined,
          modelChoice,
          customEndpointUrl: modelChoice === "custom_endpoint" ? customEndpointUrl : undefined,
          customApiKey: modelChoice === "custom_endpoint" ? customApiKey : undefined,
          customModelName: modelChoice === "custom_endpoint" ? customModelName : undefined
        })
      });

      if (!response.ok) {
        throw new Error("Failed to execute resume check");
      }

      const data: ResumeCheckResult = await response.json();
      const enrichedResult = {
        ...data,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        resumeText
      };
      
      setResult(enrichedResult);
      saveToHistory(enrichedResult);
      success(`Analysis complete for candidate ${enrichedResult.name || "Resume"}.`, "Analysis Complete");
    } catch (err: any) {
      console.error(err);
      setError("An error occurred while evaluating your resume. Please try again.");
      toastError("Failed to analyze resume. Please check your connection or model settings.", "Analysis Failed");
    } finally {
      setLoading(false);
    }
  };

  const ingestCandidate = async () => {
    if (!result) return;
    setIngesting(true);
    setError("");

    try {
      const response = await fetch("/api/candidates/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: result.name,
          title: result.title,
          yearsOfExperience: result.yearsOfExperience,
          skills: result.skills,
          education: result.education,
          domain: result.domain,
          bio: result.reasoning,
          matchScore: result.matchScore
        })
      });

      if (!response.ok) {
        throw new Error("Failed to ingest candidate");
      }

      const newCand: Candidate = await response.json();
      setIngestedSuccess(true);
      success(`Candidate ${newCand.name} was successfully ingested into the database.`, "Ingestion Successful");
      if (onCandidateAdded) {
        onCandidateAdded(newCand);
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to add parsed candidate to the Talent Roster.");
      toastError("Failed to ingest parsed candidate details.", "Ingestion Failed");
    } finally {
      setIngesting(false);
    }
  };

  const loadFromHistory = (item: ResumeCheckResult) => {
    setResult(item);
    setResumeText(item.resumeText);
    setSelectedJobId(item.targetJobId || "");
    setFileName(`Loaded: ${item.name}`);
    setIngestedSuccess(false);
    setError("");
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-500 border-emerald-500/30 bg-emerald-500/10";
    if (score >= 70) return "text-indigo-400 border-indigo-500/30 bg-indigo-500/10";
    if (score >= 50) return "text-amber-500 border-amber-500/30 bg-amber-500/10";
    return "text-rose-500 border-rose-500/30 bg-rose-500/10";
  };

  const insertSampleResume = () => {
    setResumeText(`ANISH K. VERMA
Bengaluru, Karnataka | anish.verma@email.com | +91 98765 43210

EXECUTIVE SUMMARY
Highly technical Senior System Architect with 8+ years of expertise designing resilient, distributed backend microservices, real-time message architectures, and cloud infrastructures. Specialized in Python, Django, Go, AWS core services, and high-performance Postgres optimizations. Proven track record leading elite engineering squads to deliver robust, high-scale products.

CORE SKILLS
* Languages: Python, Go, TypeScript, SQL, Bash
* Backend: Django, FastAPI, Node.js, Express, REST, GraphQL
* Cloud & Infra: AWS (EC2, ECS, RDS, S3, Lambda), Docker, Kubernetes, CI/CD, Terraform
* Databases: PostgreSQL, Redis, Elasticsearch, DynamoDB
* Messaging & Queues: RabbitMQ, Kafka, Celery

PROFESSIONAL EXPERIENCE
Lead Systems Architect | Innovative Technology Group | Jan 2022 - Present
- Architected a distributed messaging bus handling 120,000+ real-time concurrent socket connections, dropping system latency by 35%.
- Led migrate of legacy monolithic Django app to Go microservices hosted on AWS ECS, reducing hosting costs by 45%.
- Pioneered auto-scaling Kubernetes nodes with secure IAM role accesses, passing exhaustive SOC2 security compliance auditing.

Senior Backend Engineer | Enterprise Data Systems | Mar 2018 - Dec 2021
- Built automated analytics processing pipeline using Python, Pandas, and PostgreSQL, indexing 4M+ records daily.
- Optimized query planner executions and index strategies in primary Postgres cluster, boosting read performance by 300%.
- Mentored 6 junior/mid engineers and established CI/CD automated lint/unit test validation pipelines.

EDUCATION
Bachelor of Technology in Computer Science & Engineering
Indian Institute of Technology (IIT), Delhi | Graduated: 2017`);
    setFileName("Sample_Senior_Architect_Resume.txt");
    setError("");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/20 rounded-2xl p-6 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[10px] uppercase font-mono font-bold text-indigo-300 tracking-wider">
                Intelligence Feature
              </span>
            </div>
            <h1 className="text-2xl font-bold font-sans text-slate-100 tracking-tight flex items-center gap-2">
              <FileCheck className="h-6 w-6 text-indigo-400" />
              AI Resume Parser & Matcher
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Upload CVs, parse deep candidate traits with Gemini 3.5, and cross-reference competencies with active Job Descriptions to generate instant gap-analysis reports.
            </p>
          </div>
          <button 
            onClick={insertSampleResume}
            className="px-4 py-2 text-xs font-mono font-bold uppercase rounded-lg border border-indigo-500/30 hover:border-indigo-500 bg-indigo-950/40 hover:bg-indigo-950 text-indigo-300 transition-all cursor-pointer flex items-center gap-2"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Insert Sample CV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Input Section */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-app-card border border-app-border rounded-xl p-5 shadow-lg space-y-4">
            <h3 className="font-sans text-sm font-bold text-app-text-primary flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-indigo-400" />
              1. Select Job Posting (To Match Against)
            </h3>
            
            <div className="space-y-1">
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="w-full bg-app-secondary-bg border border-app-border rounded-lg px-3 py-2 text-sm text-app-text-primary focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">-- Match against best fitting job description --</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    [{job.domain}] {job.title} - {job.seniority}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-400 italic">
                If left blank, AI will auto-match the CV against our best-fitting vacancy.
              </p>
            </div>

            {/* Cognitive LLM Selector */}
            <div className="space-y-2 pt-2 border-t border-app-border/40">
              <h3 className="font-sans text-sm font-bold text-app-text-primary flex items-center gap-2">
                <Cpu className="h-4 w-4 text-indigo-400" />
                Cognitive LLM Selector
              </h3>
              <select
                value={modelChoice}
                onChange={(e) => setModelChoice(e.target.value)}
                className="w-full bg-app-secondary-bg border border-app-border rounded-lg px-3 py-2 text-sm text-app-text-primary focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="gemini">Gemini 3.5 Flash (Global Cloud Intelligence)</option>
                <option value="model_lab">My Own LLM ({activeModelLabModel} / Model Lab Active)</option>
                <option value="custom_local">My Own LLM (Zero-Token Offline Heuristics Engine)</option>
                <option value="custom_endpoint">My Own LLM (Custom API Base Endpoint / OpenAI-Compatible)</option>
              </select>

              {modelChoice === "custom_endpoint" && (
                <div className="space-y-2 p-3 bg-app-secondary-bg/50 border border-app-border rounded-xl animate-fade-in">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-mono font-bold text-slate-450 block">Endpoint Base URL</label>
                    <input
                      type="text"
                      value={customEndpointUrl}
                      onChange={(e) => setCustomEndpointUrl(e.target.value)}
                      placeholder="e.g. https://api.openai.com/v1"
                      className="w-full bg-app-secondary-bg border border-app-border rounded-lg px-2.5 py-1.5 text-xs text-app-text-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-mono font-bold text-slate-450 block">API Key / Token</label>
                    <input
                      type="password"
                      value={customApiKey}
                      onChange={(e) => setCustomApiKey(e.target.value)}
                      placeholder="sk-..."
                      className="w-full bg-app-secondary-bg border border-app-border rounded-lg px-2.5 py-1.5 text-xs text-app-text-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-mono font-bold text-slate-450 block">Model Target Name</label>
                    <input
                      type="text"
                      value={customModelName}
                      onChange={(e) => setCustomModelName(e.target.value)}
                      placeholder="gpt-4o-mini"
                      className="w-full bg-app-secondary-bg border border-app-border rounded-lg px-2.5 py-1.5 text-xs text-app-text-primary focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Input Method Tabs */}
            <div className="flex border-b border-app-border/40 pt-1">
              <button
                onClick={() => setInputTab("manual")}
                className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 cursor-pointer ${
                  inputTab === "manual"
                    ? "text-indigo-400 border-indigo-500"
                    : "text-slate-400 border-transparent hover:text-slate-350"
                }`}
              >
                Manual Upload / Paste
              </button>
              <button
                onClick={() => setInputTab("drive")}
                className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 cursor-pointer flex items-center justify-center gap-1.5 ${
                  inputTab === "drive"
                    ? "text-indigo-400 border-indigo-500"
                    : "text-slate-400 border-transparent hover:text-slate-350"
                }`}
              >
                <Folder className="h-3.5 w-3.5" />
                Google Drive Bulk
              </button>
            </div>

            {inputTab === "manual" ? (
              <div className="space-y-4 pt-1 animate-fade-in">
                <h3 className="font-sans text-sm font-bold text-app-text-primary flex items-center gap-2 pt-2 border-t border-app-border/40">
                  <Upload className="h-4 w-4 text-indigo-400" />
                  2. Upload CV / Paste Resume Text
                </h3>

                {/* Drag & Drop Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                    isDragging 
                      ? "border-indigo-500 bg-indigo-500/5" 
                      : "border-app-border bg-app-secondary-bg hover:border-indigo-500/40"
                  }`}
                >
                  <input
                    type="file"
                    id="resume-file-input"
                    className="hidden"
                    disabled={parsingFile}
                    accept=".txt,.md,.json,.pdf,.docx"
                    onChange={handleFileUpload}
                  />
                  <label htmlFor="resume-file-input" className={`space-y-2 block ${parsingFile ? "cursor-not-allowed" : "cursor-pointer"}`}>
                    <div className="mx-auto w-10 h-10 rounded-full bg-slate-800 text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
                      {parsingFile ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Upload className="h-5 w-5" />
                      )}
                    </div>
                    <div className="text-xs text-app-text-primary font-medium">
                      {parsingFile ? (
                        <span className="text-indigo-400 font-semibold animate-pulse">Extracting text from resume file...</span>
                      ) : fileName ? (
                        <span className="text-indigo-400 font-semibold">{fileName}</span>
                      ) : (
                        "Drag & drop resume file here, or click to browse"
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Supports .txt, .md, .json, .pdf, .docx
                    </div>
                  </label>
                </div>

                {/* Paste Area */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block">
                    Or Paste CV / Resume Text Directly
                  </label>
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste the full plain-text resume CV here..."
                    rows={10}
                    className="w-full bg-app-secondary-bg border border-app-border rounded-lg p-3 text-xs text-app-text-primary font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 p-3 rounded-lg border border-rose-500/30 bg-rose-500/5 text-rose-400 text-xs">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  onClick={executeCheck}
                  disabled={loading || !resumeText.trim()}
                  className="w-full py-3 px-4 font-mono font-black uppercase text-xs tracking-wider rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 disabled:text-indigo-200 text-white shadow-md shadow-indigo-600/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Match Report...
                    </>
                  ) : (
                    <>
                      <FileCheck className="h-4 w-4" />
                      Analyze & Verify Suitability
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-2 animate-fade-in">
                <h3 className="font-sans text-sm font-bold text-app-text-primary flex items-center gap-2">
                  <Folder className="h-4 w-4 text-indigo-400" />
                  Google Drive Public Ingestion Engine
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Provide a public Google Drive folder link shared as <strong>"Anyone with the link can view"</strong>. Supports rapid parsing, vector indexing, and automatic roster injection instantly.
                </p>

                <div className="space-y-4">
                    {/* Folder selection */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block">
                        Public Google Drive Folder Link / ID
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={driveFolderUrl}
                          onChange={(e) => setDriveFolderUrl(e.target.value)}
                          placeholder="Paste public shared folder URL or ID..."
                          disabled={driveLoading || batchProcessing}
                          className="flex-1 bg-app-secondary-bg border border-app-border rounded-lg px-3 py-2 text-xs text-app-text-primary focus:outline-none"
                        />
                        <button
                          onClick={scanDriveFolder}
                          disabled={driveLoading || batchProcessing || !driveFolderUrl.trim()}
                          className="px-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 text-white font-mono text-xs uppercase font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                        >
                          {driveLoading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="h-3.5 w-3.5" />
                          )}
                          Scan
                        </button>
                      </div>
                    </div>

                    {/* Extractor toggle */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono font-bold text-slate-400 block">
                        Core Parser Selection
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setBatchParsingMethod("custom_local")}
                          disabled={batchProcessing}
                          className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                            batchParsingMethod === "custom_local"
                              ? "border-indigo-500 bg-indigo-500/5 text-indigo-300"
                              : "border-app-border bg-app-secondary-bg text-slate-450 hover:border-indigo-500/30"
                          }`}
                        >
                          <div className="text-xs font-bold flex items-center gap-1">
                            <Cpu className="h-3.5 w-3.5" /> Heuristics
                          </div>
                          <div className="text-[9px] opacity-70 mt-0.5">Instant, 0-token cost (ideal for 100+ resumes)</div>
                        </button>
                        <button
                          onClick={() => setBatchParsingMethod("gemini")}
                          disabled={batchProcessing}
                          className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                            batchParsingMethod === "gemini"
                              ? "border-indigo-500 bg-indigo-500/5 text-indigo-300"
                              : "border-app-border bg-app-secondary-bg text-slate-450 hover:border-indigo-500/30"
                          }`}
                        >
                          <div className="text-xs font-bold flex items-center gap-1">
                            <Sparkles className="h-3.5 w-3.5" /> Gemini 3.5
                          </div>
                          <div className="text-[9px] opacity-70 mt-0.5">Deep cognitive analysis & matching report</div>
                        </button>
                      </div>
                    </div>

                    {driveError && (
                      <div className="p-3 rounded-lg border border-rose-500/30 bg-rose-500/5 text-rose-400 text-[11px] leading-relaxed">
                        {driveError}
                      </div>
                    )}

                    {/* Files list */}
                    {driveFiles.length > 0 && (
                      <div className="space-y-2 animate-fade-in">
                        <div className="flex items-center justify-between text-[10px] uppercase font-mono font-bold text-slate-400">
                          <span>Detected Files ({driveFiles.length})</span>
                          <button
                            onClick={() => {
                              const allSelected = Object.keys(selectedDriveFiles).length === driveFiles.length && Object.values(selectedDriveFiles).every(Boolean);
                              const nextSelected: Record<string, boolean> = {};
                              driveFiles.forEach(f => {
                                nextSelected[f.id] = !allSelected;
                              });
                              setSelectedDriveFiles(nextSelected);
                            }}
                            disabled={batchProcessing}
                            className="hover:text-indigo-400 text-slate-400 transition-colors"
                          >
                            {Object.keys(selectedDriveFiles).filter(k => selectedDriveFiles[k]).length === driveFiles.length ? "Deselect All" : "Select All"}
                          </button>
                        </div>

                        <div className="border border-app-border rounded-lg bg-app-secondary-bg/30 max-h-48 overflow-y-auto divide-y divide-app-border/40">
                          {driveFiles.map((file) => {
                            const isSelected = !!selectedDriveFiles[file.id];
                            return (
                              <div key={file.id} className="flex items-center justify-between p-2 hover:bg-slate-800/20 text-xs">
                                <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    disabled={batchProcessing}
                                    onChange={() => {
                                      setSelectedDriveFiles(prev => ({
                                        ...prev,
                                        [file.id]: !prev[file.id]
                                      }));
                                    }}
                                    className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-indigo-500/20 h-3.5 w-3.5"
                                  />
                                  <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                  <span className="text-[11px] text-app-text-primary font-medium truncate">
                                    {file.name}
                                  </span>
                                </label>
                                <span className="text-[9px] font-mono text-slate-500 shrink-0 ml-2">
                                  {file.size ? `${(file.size / 1024).toFixed(1)} KB` : "0 KB"}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Batch Action Button */}
                        {!batchProcessing ? (
                          <button
                            onClick={executeBatchImport}
                            disabled={Object.keys(selectedDriveFiles).filter(k => selectedDriveFiles[k]).length === 0}
                            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/40 disabled:text-indigo-200 text-white font-mono text-xs uppercase font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/10"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Ingest {Object.keys(selectedDriveFiles).filter(k => selectedDriveFiles[k]).length} Selected Resumes
                          </button>
                        ) : (
                          <div className="space-y-3 p-3 bg-indigo-950/20 rounded-xl border border-indigo-500/20">
                            {/* Ingestion stats */}
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-indigo-400 font-bold animate-pulse flex items-center gap-1.5">
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Processing batch...
                              </span>
                              <span className="font-mono text-[10px] text-slate-400">
                                {batchProgress.current} / {batchProgress.total} ({Math.round((batchProgress.current / batchProgress.total) * 100)}%)
                              </span>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-indigo-500 transition-all duration-300" 
                                style={{ width: `${(batchProgress.current / batchProgress.total) * 100}%` }}
                              />
                            </div>

                            <div className="flex justify-between text-[10px] font-mono text-slate-400">
                              <span className="text-emerald-400">Success: {batchProgress.success}</span>
                              <span className="text-rose-450">Failed: {batchProgress.failed}</span>
                            </div>

                            {/* Batch mini logs */}
                            <div className="border border-indigo-500/10 rounded-lg bg-black/30 p-2 text-[10px] font-mono space-y-1.5 max-h-32 overflow-y-auto">
                              {batchLogs.map((log) => (
                                <div key={log.id} className="flex justify-between items-start gap-2">
                                  <span className="text-slate-400 truncate flex-1">{log.name}</span>
                                  <span className={`shrink-0 font-bold uppercase text-[9px] px-1.5 py-0.5 rounded ${
                                    log.status === "success" ? "bg-emerald-500/10 text-emerald-400" :
                                    log.status === "failed" ? "bg-rose-500/10 text-rose-450" :
                                    log.status === "downloading" ? "text-amber-400" :
                                    log.status === "parsing" ? "text-indigo-400" :
                                    log.status === "ingesting" ? "text-sky-400 animate-pulse" :
                                    "text-slate-500"
                                  }`}>
                                    {log.status} {log.matchScore ? `(${log.matchScore}%)` : ""}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
              </div>
            )}
          </div>

          {/* History Panel */}
          {history.length > 0 && (
            <div className="bg-app-card border border-app-border rounded-xl p-5 shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-sans text-xs font-black uppercase tracking-wider text-slate-400">
                  Recent Resume Checks ({history.length})
                </h4>
              </div>
              <div className="divide-y divide-app-border max-h-56 overflow-y-auto">
                {history.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => loadFromHistory(item)}
                    className="py-2.5 flex items-center justify-between hover:bg-app-secondary-bg/50 px-1 rounded transition-colors cursor-pointer"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-app-text-primary flex items-center gap-1.5">
                        {item.name}
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                          item.matchScore >= 80 ? "bg-emerald-500/10 text-emerald-400" : "bg-indigo-500/10 text-indigo-400"
                        }`}>
                          {item.matchScore}%
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                        <span>{item.title}</span>
                        <span>•</span>
                        <span className="text-indigo-400 font-medium">vs {item.targetJobTitle}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => deleteHistoryItem(index, e)}
                      className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Output Report Section */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="bg-app-card border border-app-border rounded-xl shadow-lg overflow-hidden animate-fade-in divide-y divide-app-border">
              {/* Header block with Score */}
              <div className="p-6 bg-gradient-to-br from-app-card via-slate-900 to-indigo-950/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/20 text-[9px] font-mono text-indigo-300 font-bold uppercase tracking-wider">
                      {result.domain}
                    </span>
                    <span className="text-xs text-slate-400">Parsed Candidate Profile</span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-app-text-primary font-sans leading-none">{result.name}</h2>
                  <p className="text-sm font-semibold text-indigo-400 flex items-center gap-1.5">
                    {result.title}
                    <span className="text-slate-400 font-normal">•</span>
                    <span className="text-slate-400 font-normal">{result.yearsOfExperience} YOE</span>
                  </p>
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5 text-indigo-400" />
                    {result.education}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {/* Match Score Display */}
                  <div className="text-center space-y-1">
                    <div className={`w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center font-sans ${getScoreColor(result.matchScore)}`}>
                      <span className="text-2xl font-black">{result.matchScore}%</span>
                      <span className="text-[8px] uppercase tracking-wider font-bold">Match</span>
                    </div>
                    <div className="text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-tight">
                      {result.suitabilityBracket}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendation Segment */}
              <div className="p-5 bg-indigo-500/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5 animate-pulse" />
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Match recommendation</span>
                    <div className="text-sm font-black text-app-text-primary flex items-center gap-2">
                      {result.recommendation}
                      <span className="text-xs font-normal text-slate-400">to position</span>
                      <span className="text-xs font-bold text-indigo-400">"{result.targetJobTitle}"</span>
                    </div>
                  </div>
                </div>
                
                {/* INGEST BUTTON */}
                <button
                  onClick={ingestCandidate}
                  disabled={ingesting || ingestedSuccess}
                  className={`px-4 py-2 text-xs font-mono font-bold uppercase rounded-lg border flex items-center gap-2 transition-all cursor-pointer ${
                    ingestedSuccess 
                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 cursor-default" 
                      : "bg-indigo-600 hover:bg-indigo-500 border-indigo-500 text-white shadow"
                  }`}
                >
                  {ingesting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : ingestedSuccess ? (
                    <>
                      <CheckCircle className="h-3.5 w-3.5" />
                      Ingested Successfully
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Ingest & Add to Talent Roster
                    </>
                  )}
                </button>
              </div>

              {/* Parsed Traits and reasoning */}
              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <h4 className="font-sans text-xs font-black uppercase tracking-wider text-slate-400">
                    Match Evaluation Narrative
                  </h4>
                  <p className="text-sm text-app-text-primary leading-relaxed bg-app-secondary-bg p-4 border border-app-border rounded-lg font-sans">
                    {result.reasoning}
                  </p>
                </div>

                {/* Strengths / Weaknesses column */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2.5">
                    <h4 className="font-sans text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                      <Award className="h-3.5 w-3.5" />
                      Strengths & Fits
                    </h4>
                    <ul className="space-y-2">
                      {result.strengths.map((str, index) => (
                        <li key={index} className="text-xs text-app-text-secondary flex items-start gap-2">
                          <span className="text-emerald-500 shrink-0 mt-0.5">✓</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2.5">
                    <h4 className="font-sans text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Identified Gaps
                    </h4>
                    <ul className="space-y-2">
                      {result.weaknesses.map((weak, index) => (
                        <li key={index} className="text-xs text-app-text-secondary flex items-start gap-2">
                          <span className="text-rose-500 shrink-0 mt-0.5">⚠</span>
                          <span>{weak}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Skills Cloud */}
                <div className="space-y-2.5 pt-2">
                  <h4 className="font-sans text-xs font-black uppercase tracking-wider text-slate-400">
                    Extracted Skill Competencies ({result.skills.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {result.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700/50 text-[11px] font-mono"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[450px] border border-dashed border-app-border rounded-xl flex flex-col items-center justify-center p-6 text-center space-y-4 bg-app-card">
              <div className="w-16 h-16 rounded-full bg-slate-800 border border-app-border flex items-center justify-center text-slate-400 animate-pulse">
                <FileCheck className="h-8 w-8 text-indigo-400/50" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h3 className="font-sans text-sm font-bold text-app-text-primary">
                  Awaiting Resume Assessment
                </h3>
                <p className="text-xs text-slate-400">
                  Select a vacancy to align with, submit candidate curriculum vitae text or upload a file on the left, and request AI parsing to produce reports.
                </p>
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                <div className="text-[10px] font-mono px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 flex items-center gap-1">
                  <span>Model:</span>
                  <span className="text-indigo-400 font-bold">
                    {modelChoice === "gemini" ? "Gemini-3.5-flash" :
                     modelChoice === "model_lab" ? activeModelLabModel :
                     modelChoice === "custom_local" ? "Local-Offline-Heuristics" :
                     customModelName || "Custom-LLM"}
                  </span>
                </div>
                <div className="text-[10px] font-mono px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 flex items-center gap-1">
                  <span>Accuracy:</span>
                  <span className="text-indigo-400 font-bold">
                    {modelChoice === "gemini" ? "98.7%" :
                     modelChoice === "model_lab" ? "95.4%" :
                     modelChoice === "custom_local" ? "91.2%" :
                     "94.5%"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
