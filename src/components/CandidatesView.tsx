import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  Filter, 
  MapPin, 
  Code2, 
  GraduationCap, 
  ChevronRight, 
  Sparkles, 
  UserSquare2,
  Calendar,
  CheckCircle,
  FileCheck2,
  TrendingUp,
  MessageSquareShare,
  Sliders,
  DollarSign,
  Briefcase,
  Download,
  Check,
  X,
  Tag,
  Trash2,
  CheckSquare,
  Square,
  Mail,
  Copy,
  Users,
  RefreshCw,
  Plus,
  Eye,
  ChevronDown,
  ChevronUp,
  ArrowLeft
} from "lucide-react";
import { Candidate, JobDescription } from "../types";
import { CareerDNAView } from "./CareerDNAView";
import { useThemeAndDensity } from "../context/ThemeAndDensityContext";
import { useSearch, useSearchFilters } from "../context/SearchContext";
import { jsPDF } from "jspdf";
import { useNotification } from "../context/NotificationContext";
import { motion, AnimatePresence } from "motion/react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  LabelList,
  Tooltip
} from "recharts";

interface CustomTag {
  id: string;
  name: string;
  color: string;
}

const COLOR_MAPS: Record<string, { bg: string, text: string, border: string, dot: string }> = {
  indigo: { bg: "bg-indigo-50 dark:bg-indigo-950/30", text: "text-indigo-600 dark:text-indigo-400", border: "border-indigo-100/60 dark:border-indigo-900/30", dot: "bg-indigo-500" },
  emerald: { bg: "bg-emerald-50 dark:bg-emerald-950/30", text: "text-emerald-600 dark:text-emerald-400", border: "border-emerald-100/60 dark:border-emerald-900/30", dot: "bg-emerald-500" },
  amber: { bg: "bg-amber-50 dark:bg-amber-950/30", text: "text-amber-600 dark:text-amber-400", border: "border-amber-100/60 dark:border-amber-900/30", dot: "bg-amber-500" },
  purple: { bg: "bg-purple-50 dark:bg-purple-950/30", text: "text-purple-600 dark:text-purple-400", border: "border-purple-100/60 dark:border-purple-900/30", dot: "bg-purple-500" },
  rose: { bg: "bg-rose-50 dark:bg-rose-950/30", text: "text-rose-600 dark:text-rose-400", border: "border-rose-100/60 dark:border-rose-900/30", dot: "bg-rose-500" },
  blue: { bg: "bg-blue-50 dark:bg-blue-950/30", text: "text-blue-600 dark:text-blue-400", border: "border-blue-100/60 dark:border-blue-900/30", dot: "bg-blue-500" },
  pink: { bg: "bg-pink-50 dark:bg-pink-950/30", text: "text-pink-600 dark:text-pink-400", border: "border-pink-100/60 dark:border-pink-900/30", dot: "bg-pink-500" },
  cyan: { bg: "bg-cyan-50 dark:bg-cyan-950/30", text: "text-cyan-600 dark:text-cyan-400", border: "border-cyan-100/60 dark:border-cyan-900/30", dot: "bg-cyan-500" }
};

const highlightText = (text: string, searchQuery: string) => {
  if (!searchQuery || !searchQuery.trim()) {
    return <>{text}</>;
  }
  const tokens = searchQuery
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1);

  if (tokens.length === 0) {
    return <>{text}</>;
  }

  // Sort by descending length so longer tokens are matched first
  tokens.sort((a, b) => b.length - a.length);

  // Escape special regex characters in each token
  const escapedTokens = tokens.map((t) => t.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"));
  const pattern = `(${escapedTokens.join("|")})`;
  const regex = new RegExp(pattern, "gi");

  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) => {
        const isMatch = tokens.some((t) => part.toLowerCase() === t.toLowerCase());
        return isMatch ? (
          <mark
            key={i}
            className="bg-yellow-200 dark:bg-yellow-600/50 text-yellow-950 dark:text-yellow-100 font-semibold px-0.5 rounded-[2px]"
          >
            {part}
          </mark>
        ) : (
          part
        );
      })}
    </>
  );
};

interface CandidatesViewProps {
  candidates: Candidate[];
  selectedCandidate: Candidate | null;
  onSelectCandidate: (candidate: Candidate) => void;
  onRunSimulation: (candidateId: string, jobId: string) => void;
  onStartBoardroomDebate: (candidateId: string, jobId: string) => void;
  jobs: JobDescription[];
  onNavigateToTab: (tabId: string) => void;
  onReloadCandidates?: () => void;
}

export const CandidatesView: React.FC<CandidatesViewProps> = ({
  candidates,
  selectedCandidate,
  onSelectCandidate,
  onRunSimulation,
  onStartBoardroomDebate,
  jobs,
  onNavigateToTab,
  onReloadCandidates
}) => {
  const { theme, resolvedTheme, density, spacing, fontSize } = useThemeAndDensity();
  const { query, setQuery } = useSearch();
  const { filterCandidates } = useSearchFilters();
  const { success, error: toastError } = useNotification();
  const [exportingPdf, setExportingPdf] = useState(false);

  // Bulk selection and drawer states
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<string[]>([]);
  const [isBulkDrawerOpen, setIsBulkDrawerOpen] = useState(false);
  const [bulkTag, setBulkTag] = useState("");
  const [bulkJobId, setBulkJobId] = useState("");
  const [isApplyingBulk, setIsApplyingBulk] = useState(false);

  const handleExportCandidatePDF = (c: Candidate) => {
    try {
      setExportingPdf(true);
      const doc = new jsPDF();
      
      // Page 1 Header banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(14, 15, 182, 38, "F");
      
      // Badge / ID
      doc.setFillColor(59, 130, 246); // Blue-500
      doc.rect(20, 22, 35, 6, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.text(c.id, 23, 26);
      
      if (c.hiddenGemScore >= 75) {
        doc.setFillColor(245, 158, 11); // Amber-500
        doc.rect(60, 22, 28, 6, "F");
        doc.text("HIDDEN GEM", 63, 26);
      }
      
      // Name
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text(c.name.toUpperCase(), 20, 37);
      
      // Title
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(203, 213, 225); // Slate-300
      doc.text(`${c.title} | ${c.profile.current_company || "Independent"}`, 20, 43);
      doc.text(`Domain: ${c.domain}  |  Exp: ${c.profile.years_of_experience} Years  |  Location: ${c.profile.location}, ${c.profile.country}`, 20, 48);

      // Section I: Bio
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("I. PROFESSIONAL SUMMARY", 14, 63);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105); // slate-600
      const splitBio = doc.splitTextToSize(c.bio, 182);
      doc.text(splitBio, 14, 69);
      
      // Let's compute height occupied by bio to place next section dynamically
      const bioHeight = splitBio.length * 5;
      let currentY = 69 + bioHeight + 8;
      
      // Section II: Recruiting Metrics & Signals
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("II. RECRUITING SIGNALS & VERIFICATION MARKS", 14, currentY);
      currentY += 6;
      
      // Box/Grid for signals
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(241, 245, 249);
      doc.rect(14, currentY, 182, 18, "FD");
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("WORK MODE PREFERENCE", 18, currentY + 6);
      doc.text("NOTICE PERIOD", 65, currentY + 6);
      doc.text("EXPECTED SALARY", 110, currentY + 6);
      doc.text("WILLING TO RELOCATE", 155, currentY + 6);
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(c.redrob_signals.preferred_work_mode.toUpperCase(), 18, currentY + 13);
      doc.text(`${c.redrob_signals.notice_period_days} Days`, 65, currentY + 13);
      doc.text(`INR ${c.redrob_signals.expected_salary_range_inr_lpa.min}-${c.redrob_signals.expected_salary_range_inr_lpa.max} LPA`, 110, currentY + 13);
      doc.text(c.redrob_signals.willing_to_relocate ? "YES" : "NO", 155, currentY + 13);
      
      currentY += 26;
      
      // Section III: Verified Skills Matrix
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("III. VERIFIED SKILLS MATRIX", 14, currentY);
      currentY += 5;
      
      // Skill Table headers
      doc.setFillColor(241, 245, 249);
      doc.rect(14, currentY, 182, 7, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text("Skill Name", 18, currentY + 5);
      doc.text("Proficiency Level", 90, currentY + 5);
      doc.text("Verified Assessment Score", 140, currentY + 5);
      currentY += 12;
      
      c.skills_raw.forEach((sk) => {
        if (currentY > 275) {
          doc.addPage();
          currentY = 20;
        }
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(sk.name, 18, currentY);
        doc.text(sk.proficiency.charAt(0).toUpperCase() + sk.proficiency.slice(1), 90, currentY);
        
        const score = c.redrob_signals.skill_assessment_scores[sk.name];
        doc.setFont("helvetica", "bold");
        if (score) {
          doc.setTextColor(79, 70, 229); // Indigo-600
          doc.text(`${score}% Score`, 140, currentY);
        } else {
          doc.setTextColor(148, 163, 184); // Slate-400
          doc.text("N/A", 140, currentY);
        }
        
        doc.setDrawColor(241, 245, 249);
        doc.line(14, currentY + 2, 196, currentY + 2);
        currentY += 7.5;
      });
      
      currentY += 8;
      
      // Section IV: Education
      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }
      
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("IV. EDUCATION", 14, currentY);
      currentY += 5;
      
      c.education_raw.forEach((edu) => {
        if (currentY > 265) {
          doc.addPage();
          currentY = 20;
        }
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text(edu.institution, 14, currentY);
        
        // Tier Badge
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(220, 38, 38); // red-600
        doc.text(`[${edu.tier.toUpperCase().replace("_", " ")}]`, 130, currentY);
        
        currentY += 4.5;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(`${edu.degree} in ${edu.field_of_study} (Class of ${edu.end_year})`, 14, currentY);
        
        if (edu.grade) {
          currentY += 4;
          doc.setFont("helvetica", "italic");
          doc.setFontSize(8.5);
          doc.setTextColor(100, 116, 139);
          doc.text(`Grade/GPA: ${edu.grade}`, 14, currentY);
        }
        
        currentY += 8;
      });
      
      // Section V: Professional Career History
      if (currentY > 230) {
        doc.addPage();
        currentY = 20;
      } else {
        currentY += 4;
      }
      
      doc.setTextColor(15, 23, 42);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("V. PROFESSIONAL EXPERIENCE", 14, currentY);
      currentY += 6;
      
      c.career_history.forEach((history, idx) => {
        if (currentY > 240) {
          doc.addPage();
          currentY = 20;
        }
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text(history.title.toUpperCase(), 14, currentY);
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(79, 70, 229); // Indigo-600
        doc.text(`${history.duration_months} Months`, 160, currentY);
        
        currentY += 4.5;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(`${history.company}  |  Size: ${history.company_size}  |  Industry: ${history.industry}`, 14, currentY);
        
        currentY += 4;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`${history.start_date} to ${history.end_date || "Present"}`, 14, currentY);
        
        currentY += 5;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        const splitDesc = doc.splitTextToSize(history.description, 182);
        doc.text(splitDesc, 14, currentY);
        
        currentY += (splitDesc.length * 4.5) + 8;
      });
      
      // Footer page numbers
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Page ${i} of ${pageCount}`, 95, 285);
        doc.text("Redrob Talent Intelligence Verification Suite", 14, 285);
      }
      
      doc.save(`Redrob_Profile_Summary_${c.name.replace(/\s+/g, "_")}.pdf`);
      success("The beautiful candidate profile summary has been compiled and downloaded as PDF.", "PDF Downloaded");
    } catch (err) {
      console.error(err);
      toastError("Failed to export candidate profile PDF.", "Export Error");
    } finally {
      setExportingPdf(false);
    }
  };

  const handleExportPoolPDF = () => {
    try {
      setExportingPdf(true);
      const doc = new jsPDF();
      
      let currentY = 15;
      
      // Page 1: Header Banner
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(14, currentY, 182, 32, "F");
      
      // Brand tag
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(129, 140, 248); // Indigo-400
      doc.text("REDROB TALENT INTELLIGENCE", 20, currentY + 10);
      
      // Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.text("CANDIDATE POOL EXPORT REPORT", 20, currentY + 19);
      
      // Subtitle with count
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(203, 213, 225); // slate-300
      doc.text(`${filteredCandidates.length} verified candidate profile(s) listed below`, 20, currentY + 26);
      
      // Metadata
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text("GENERATED ON", 150, currentY + 11);
      
      const formattedDate = new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      doc.text(formattedDate, 150, currentY + 17);
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(52, 211, 153); // Emerald-400
      doc.text("CONFIDENTIAL", 150, currentY + 25);
      
      currentY += 32 + 8; // Advance past banner
      
      // Active Filters Summary Card
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.rect(14, currentY, 182, 20, "FD");
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text("FILTER CRITERIA APPLIED", 18, currentY + 6);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text("DOMAIN FOCUS", 18, currentY + 11);
      doc.text("MIN EXPERIENCE", 65, currentY + 11);
      doc.text("HIDDEN GEMS ONLY", 110, currentY + 11);
      doc.text("RANKING BASE", 150, currentY + 11);
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85); // slate-700
      doc.text(selectedDomain, 18, currentY + 16);
      doc.text(`${minExp} Years`, 65, currentY + 16);
      doc.text(hideGemsOnly ? "Yes" : "No", 110, currentY + 16);
      const activeJob = jobs.find(j => j.id === rankingJobId);
      const rankingText = activeJob ? (activeJob.title.length > 22 ? activeJob.title.substring(0, 22) + "..." : activeJob.title) : "Default Index";
      doc.text(rankingText, 150, currentY + 16);
      
      currentY += 20 + 8; // Advance past criteria card
      
      // Table Header Row
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(14, currentY, 182, 7, "F");
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text("Candidate Profile", 18, currentY + 5);
      doc.text("Domain & Exp", 85, currentY + 5);
      doc.text("Top Skills", 130, currentY + 5);
      doc.text(activeJob ? "Match Score" : "Recruitability", 170, currentY + 5);
      
      currentY += 7 + 4; // Reset Y to row content starting point
      
      // Row render
      filteredCandidates.forEach((cand) => {
        if (currentY + 18 > 275) {
          doc.addPage();
          
          // Small continuous header banner
          doc.setFillColor(15, 23, 42); // slate-900
          doc.rect(14, 15, 182, 10, "F");
          doc.setTextColor(255, 255, 255);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(8);
          doc.text("REDROB CANDIDATE POOL REPORT (CONTINUED)", 18, 21.5);
          
          currentY = 28;
          // Sub-page Table Header Row
          doc.setFillColor(241, 245, 249); // slate-100
          doc.rect(14, currentY, 182, 7, "F");
          
          doc.setFont("helvetica", "bold");
          doc.setFontSize(8.5);
          doc.setTextColor(51, 65, 85);
          doc.text("Candidate Profile", 18, currentY + 5);
          doc.text("Domain & Exp", 85, currentY + 5);
          doc.text("Top Skills", 130, currentY + 5);
          doc.text(activeJob ? "Match Score" : "Recruitability", 170, currentY + 5);
          
          currentY += 7 + 4;
        }
        
        // --- Column 1: Candidate Profile ---
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text(cand.name, 18, currentY + 4);
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(79, 70, 229); // Indigo-600
        doc.text(cand.id, 18, currentY + 8);
        if (cand.hiddenGemScore >= 75) {
          doc.setTextColor(217, 119, 6); // Amber-600
          doc.text("[GEM]", 32, currentY + 8);
        }
        
        const titleTxt = cand.title.length > 32 ? cand.title.substring(0, 32) + "..." : cand.title;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        doc.text(titleTxt, 18, currentY + 12);
        
        // --- Column 2: Domain & Exp ---
        const domainTxt = cand.domain.length > 25 ? cand.domain.substring(0, 25) + "..." : cand.domain;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        doc.text(domainTxt, 85, currentY + 4);
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(`${cand.profile.years_of_experience} Yrs Exp`, 85, currentY + 9);
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text(cand.profile.location, 85, currentY + 13);
        
        // --- Column 3: Top Skills ---
        const topSkills = cand.skills.slice(0, 3).join(", ");
        const splitSkills = doc.splitTextToSize(topSkills, 38);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        doc.text(splitSkills, 130, currentY + 4);
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text(`Notice: ${cand.redrob_signals.notice_period_days} Days`, 130, currentY + 13);
        
        // --- Column 4: Match Score & Status ---
        const scoreVal = activeJob ? cand.matchScore : cand.recruitabilityIndex;
        if (scoreVal >= 85) {
          doc.setTextColor(5, 150, 105); // Emerald-600
        } else if (scoreVal >= 70) {
          doc.setTextColor(37, 99, 235); // Blue-600
        } else {
          doc.setTextColor(71, 85, 105); // Slate-600
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text(`${scoreVal}%`, 170, currentY + 5);
        
        const stat = cand.status || "Applied";
        if (stat === "Offer Extended") doc.setTextColor(147, 51, 234); // Purple-600
        else if (stat === "Interviewing") doc.setTextColor(217, 119, 6); // Amber-600
        else if (stat === "Applied") doc.setTextColor(37, 99, 235); // Blue-600
        else if (stat === "Shortlisted") doc.setTextColor(13, 148, 136); // Teal-600
        else if (stat === "Rejected") doc.setTextColor(225, 29, 72); // Rose-600
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.text(stat.toUpperCase(), 170, currentY + 10);
        
        // Draw bottom divider line
        doc.setDrawColor(241, 245, 249);
        doc.line(14, currentY + 15.5, 196, currentY + 15.5);
        
        currentY += 16.5;
      });
      
      // Render page numbers in footers
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Page ${i} of ${pageCount}`, 95, 285);
        doc.text("Redrob Talent Intelligence Verification Suite", 14, 285);
        doc.text("CONFIDENTIAL - INTERNAL HR USE ONLY", 148, 285);
      }
      
      doc.save(`Redrob_Candidate_Pool_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
      success("The active candidate pool report has been compiled and downloaded as PDF.", "PDF Exported");
    } catch (err) {
      console.error(err);
      toastError("Failed to export candidate pool report PDF.", "Export Error");
    } finally {
      setExportingPdf(false);
    }
  };

  // Search state and filters
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<string>(() => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  });

  const handleSync = () => {
    setIsSyncing(true);
    if (onReloadCandidates) {
      onReloadCandidates();
    }
    setTimeout(() => {
      setIsSyncing(false);
      setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      success("Candidates list synchronized successfully.", "Data Refreshed");
    }, 1200);
  };

  const [selectedDomain, setSelectedDomain] = useState("All Domains");
  const [minExp, setMinExp] = useState(0);
  const [hideGemsOnly, setHideGemsOnly] = useState(false);
  const [localSelectedJobId, setLocalSelectedJobId] = useState("");
  const [rankingJobId, setRankingJobId] = useState<string>("default");
  const [skillGapFilter, setSkillGapFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"default" | "name" | "seniority" | "last_updated">("default");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Advanced Filter and Quick View states
  const [isFilterPanelExpanded, setIsFilterPanelExpanded] = useState(false);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedSeniorityLevels, setSelectedSeniorityLevels] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [quickViewCandidate, setQuickViewCandidate] = useState<Candidate | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "details">("list");

  // Custom Tagging System state
  const [customTags, setCustomTags] = useState<CustomTag[]>(() => {
    const saved = localStorage.getItem("redrob_custom_tags");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse custom tags", e);
      }
    }
    const defaultTags: CustomTag[] = [
      { id: "tag-1", name: "Star Candidate", color: "indigo" },
      { id: "tag-2", name: "Shortlisted", color: "emerald" },
      { id: "tag-3", name: "Requires Review", color: "amber" },
      { id: "tag-4", name: "Overqualified", color: "purple" },
      { id: "tag-5", name: "High Potential", color: "rose" }
    ];
    localStorage.setItem("redrob_custom_tags", JSON.stringify(defaultTags));
    return defaultTags;
  });

  const [candidateTags, setCandidateTags] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem("redrob_candidate_tags");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse candidate tags", e);
      }
    }
    return {};
  });

  const [selectedTagFilter, setSelectedTagFilter] = useState<string>("All Tags");
  const [isTagPopoverOpen, setIsTagPopoverOpen] = useState(false);
  const [activeInlineTagCandidateId, setActiveInlineTagCandidateId] = useState<string | null>(null);
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState("indigo");

  useEffect(() => {
    localStorage.setItem("redrob_custom_tags", JSON.stringify(customTags));
  }, [customTags]);

  useEffect(() => {
    localStorage.setItem("redrob_candidate_tags", JSON.stringify(candidateTags));
  }, [candidateTags]);

  const handleCreateTag = (name: string, color: string) => {
    if (!name.trim()) return;
    const isDuplicate = customTags.some(t => t.name.toLowerCase() === name.trim().toLowerCase());
    if (isDuplicate) {
      toastError("A tag with this name already exists.", "Duplicate Tag");
      return;
    }
    const newTag: CustomTag = {
      id: `tag-${Date.now()}`,
      name: name.trim(),
      color
    };
    setCustomTags(prev => [...prev, newTag]);
    success(`Tag "${name.trim()}" created successfully.`, "Tag Created");
  };

  const handleToggleCandidateTag = (candidateId: string, tagId: string) => {
    setCandidateTags(prev => {
      const current = prev[candidateId] || [];
      const updated = current.includes(tagId)
        ? current.filter(id => id !== tagId)
        : [...current, tagId];
      return {
        ...prev,
        [candidateId]: updated
      };
    });
  };

  const handleDeleteTag = (tagId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setCustomTags(prev => prev.filter(t => t.id !== tagId));
    setCandidateTags(prev => {
      const cleaned: Record<string, string[]> = {};
      Object.keys(prev).forEach(candId => {
        cleaned[candId] = prev[candId].filter(id => id !== tagId);
      });
      return cleaned;
    });
    if (selectedTagFilter === tagId) {
      setSelectedTagFilter("All Tags");
    }
    success("Tag deleted successfully.", "Tag Removed");
  };

  const [colWidths, setColWidths] = useState({
    name: 180,
    seniority: 120,
    updated: 120,
  });

  const activeResizer = useRef<{
    colKey: 'name' | 'seniority' | 'updated';
    startX: number;
    startWidth: number;
  } | null>(null);

  const handleMouseDown = (
    e: React.MouseEvent,
    colKey: 'name' | 'seniority' | 'updated'
  ) => {
    e.preventDefault();
    e.stopPropagation();
    activeResizer.current = {
      colKey,
      startX: e.clientX,
      startWidth: colWidths[colKey],
    };
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  // Helper to estimate Time-To-Hire based on candidate characteristics
  const getEstimatedTimeToHire = (cand: Candidate) => {
    let baseDaysMin = 20;
    let baseDaysMax = 35;
    
    const status = cand.status || "Applied";
    if (status === "Offer Extended") {
      baseDaysMin = 2;
      baseDaysMax = 7;
    } else if (status === "Interviewing") {
      baseDaysMin = 10;
      baseDaysMax = 18;
    } else if (status === "Shortlisted") {
      baseDaysMin = 15;
      baseDaysMax = 25;
    } else if (status === "Rejected") {
      return { text: "Completed", color: "text-rose-600 bg-rose-50/50 border-rose-100", label: "Completed" };
    }

    // Adjust by experience (higher exp usually means more interview rounds/approvals)
    const exp = cand.profile?.years_of_experience || 0;
    if (exp > 8) {
      baseDaysMin += 5;
      baseDaysMax += 10;
    } else if (exp < 3) {
      baseDaysMin = Math.max(3, baseDaysMin - 5);
      baseDaysMax = Math.max(5, baseDaysMax - 5);
    }

    // Adjust by Domain complexity
    const domain = cand.domain || "";
    if (domain.includes("AI") || domain.includes("Machine") || domain.includes("Data")) {
      baseDaysMin += 3;
      baseDaysMax += 6;
    }

    // Higher recruitability index correlates with slightly faster decision loops
    const recruitIdx = cand.recruitabilityIndex || 50;
    if (recruitIdx > 80) {
      baseDaysMin = Math.max(2, baseDaysMin - 3);
      baseDaysMax = Math.max(4, baseDaysMax - 3);
    }

    const text = `${baseDaysMin}-${baseDaysMax} days`;
    
    // Color categorization based on speed
    let color = "text-amber-600 bg-amber-50/50 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30";
    let label = "Average pace";
    if (baseDaysMax <= 10) {
      color = "text-emerald-600 bg-emerald-50/50 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30";
      label = "Fast-track";
    } else if (baseDaysMax > 28) {
      color = "text-indigo-600 bg-indigo-50/50 border-indigo-100 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30";
      label = "Diligent review";
    }

    return { text, color, label };
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!activeResizer.current) return;
    const { colKey, startX, startWidth } = activeResizer.current;
    const deltaX = e.clientX - startX;
    const newWidth = Math.max(60, startWidth + deltaX); // min width of 60px
    setColWidths(prev => ({
      ...prev,
      [colKey]: newWidth
    }));
  };

  const handleMouseUp = () => {
    activeResizer.current = null;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  // Clean up event listeners on unmount
  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const domains = ["All Domains", "AI & Machine Learning", "Data Engineering", "Backend Development", "Frontend Development", "Product & Operations"];

  // Semantic Similarity Match Calculation
  const calculateMatchScore = (cand: Candidate, job: JobDescription | undefined) => {
    if (!job) {
      return { 
        total: cand.recruitabilityIndex, 
        skills: Math.round(cand.recruitabilityIndex * 0.95), 
        exp: Math.round(cand.recruitabilityIndex * 0.92), 
        title: Math.round(cand.recruitabilityIndex * 0.88), 
        domain: 100 
      };
    }

    // 1. Skills overlap (40% weight)
    const jobSkills = (job.skillsAndTech || []).map(s => s.toLowerCase());
    const candidateSkills = (cand.skills || []).map(s => s.toLowerCase());
    let skillScore = 0;
    if (jobSkills.length > 0) {
      const matchCount = jobSkills.filter(js => candidateSkills.some(cs => cs.includes(js) || js.includes(cs))).length;
      skillScore = Math.min(100, Math.round((matchCount / jobSkills.length) * 100));
    } else {
      skillScore = 80;
    }

    // 2. Experience level match (20% weight)
    const candidateExp = cand.profile.years_of_experience;
    let idealMinExp = 0;
    let idealMaxExp = 15;
    const jobTitleLower = job.title.toLowerCase();
    const jobLevelLower = job.level.toLowerCase();

    if (jobLevelLower.includes("senior") || jobTitleLower.includes("senior")) {
      idealMinExp = 5;
      idealMaxExp = 12;
    } else if (jobLevelLower.includes("lead") || jobLevelLower.includes("principal") || jobTitleLower.includes("lead") || jobTitleLower.includes("principal")) {
      idealMinExp = 8;
      idealMaxExp = 18;
    } else if (jobLevelLower.includes("junior") || jobTitleLower.includes("junior")) {
      idealMinExp = 1;
      idealMaxExp = 4;
    } else {
      idealMinExp = 3;
      idealMaxExp = 8;
    }

    let expScore = 100;
    if (candidateExp < idealMinExp) {
      expScore = Math.max(30, 100 - (idealMinExp - candidateExp) * 15);
    } else if (candidateExp > idealMaxExp) {
      expScore = Math.max(50, 100 - (candidateExp - idealMaxExp) * 5);
    }

    // 3. Title & Bio Alignment (20% weight)
    const jobTitleWords = job.title.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const candTitleWords = cand.title.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const candBioWords = cand.bio.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    
    let titleOverlap = 0;
    jobTitleWords.forEach(jw => {
      if (candTitleWords.some(cw => cw.includes(jw) || jw.includes(cw))) titleOverlap += 50;
      else if (candBioWords.some(cw => cw.includes(jw) || jw.includes(cw))) titleOverlap += 20;
    });
    const titleScore = Math.min(100, Math.max(35, titleOverlap));

    // 4. Domain Congruence (20% weight)
    const jobDomainLower = (job.domain || "").toLowerCase();
    const candDomainLower = (cand.domain || "").toLowerCase();
    let domainScore = 40;
    if (candDomainLower === jobDomainLower || jobDomainLower.includes(candDomainLower) || candDomainLower.includes(jobDomainLower)) {
      domainScore = 100;
    } else if (
      (candDomainLower.includes("frontend") && jobDomainLower.includes("frontend")) ||
      (candDomainLower.includes("backend") && jobDomainLower.includes("backend")) ||
      (candDomainLower.includes("ml") && jobDomainLower.includes("machine learning"))
    ) {
      domainScore = 95;
    }

    // Composite Score
    const totalScore = Math.round(
      skillScore * 0.4 +
      expScore * 0.2 +
      titleScore * 0.2 +
      domainScore * 0.2
    );

    return {
      total: totalScore,
      skills: skillScore,
      exp: expScore,
      title: titleScore,
      domain: domainScore
    };
  };

  const getSkillGapDetails = (cand: Candidate, job: JobDescription | undefined) => {
    if (!job || !job.skillsAndTech || job.skillsAndTech.length === 0) {
      return {
        matched: [],
        missing: [],
        bonus: cand.skills || [],
        coveragePercent: 100,
        gapCount: 0
      };
    }

    const jobSkills = job.skillsAndTech;
    const candSkills = cand.skills || [];

    const matched = jobSkills.filter(reqSkill => 
      candSkills.some(candSkill => 
        candSkill.toLowerCase().includes(reqSkill.toLowerCase()) || 
        reqSkill.toLowerCase().includes(candSkill.toLowerCase())
      )
    );

    const missing = jobSkills.filter(reqSkill => 
      !candSkills.some(candSkill => 
        candSkill.toLowerCase().includes(reqSkill.toLowerCase()) || 
        reqSkill.toLowerCase().includes(candSkill.toLowerCase())
      )
    );

    const bonus = candSkills.filter(candSkill => 
      !jobSkills.some(reqSkill => 
        candSkill.toLowerCase().includes(reqSkill.toLowerCase()) || 
        reqSkill.toLowerCase().includes(candSkill.toLowerCase())
      )
    );

    const coveragePercent = jobSkills.length > 0 
      ? Math.round((matched.length / jobSkills.length) * 100) 
      : 100;

    return {
      matched,
      missing,
      bonus,
      coveragePercent,
      gapCount: missing.length
    };
  };

  // Helper to get candidate seniority level label
  const getCandidateSeniorityLevel = (years: number) => {
    if (years < 3) return "Junior (<3 yrs)";
    if (years <= 5) return "Mid-Level (3-5 yrs)";
    if (years <= 9) return "Senior (6-9 yrs)";
    return "Lead / Principal (10+ yrs)";
  };

  // Get dynamic unique domains (departments) from candidates
  const availableDepartments = Array.from(new Set(candidates.map(c => c.domain))).filter(Boolean);

  const availableSeniorityLevels = [
    "Junior (<3 yrs)",
    "Mid-Level (3-5 yrs)",
    "Senior (6-9 yrs)",
    "Lead / Principal (10+ yrs)"
  ];

  // Get top 24 unique/most frequent skills from candidates
  const skillFrequencies = candidates.flatMap(c => c.skills || []).reduce((acc, skill) => {
    acc[skill] = (acc[skill] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topSkills = Object.entries(skillFrequencies)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24)
    .map(([skill]) => skill)
    .sort();

  // Filter candidates first using centralized filterCandidates hook
  const baseFilteredCandidates = filterCandidates(candidates, {
    domain: selectedDomain,
    minExp,
    hideGemsOnly,
  });

  // Apply Advanced collapsible multi-select filters
  const advancedFilteredCandidates = baseFilteredCandidates.filter(cand => {
    // 1. Department/Domain multi-select (if any is selected)
    if (selectedDepartments.length > 0) {
      if (!selectedDepartments.includes(cand.domain)) {
        return false;
      }
    }

    // 2. Seniority Level multi-select (if any is selected)
    if (selectedSeniorityLevels.length > 0) {
      const level = getCandidateSeniorityLevel(cand.profile?.years_of_experience || 0);
      if (!selectedSeniorityLevels.includes(level)) {
        return false;
      }
    }

    // 3. Skills multi-select (if any is selected)
    if (selectedSkills.length > 0) {
      const candSkillsLower = (cand.skills || []).map(s => s.toLowerCase());
      const hasMatchedSkill = selectedSkills.some(skill => 
        candSkillsLower.includes(skill.toLowerCase())
      );
      if (!hasMatchedSkill) {
        return false;
      }
    }

    return true;
  });

  const activeJob = jobs.find(j => j.id === rankingJobId);

  // Compute Match Scores and Skill Gaps
  const candidatesWithMatchScores = advancedFilteredCandidates.map(cand => {
    const match = calculateMatchScore(cand, activeJob);
    const skillGap = getSkillGapDetails(cand, activeJob);
    return {
      ...cand,
      matchScore: match.total,
      matchBreakdown: match,
      skillGap
    };
  });

  // Apply Skill Gap Filter
  const afterSkillGapFilteredCandidates = candidatesWithMatchScores.filter(cand => {
    if (rankingJobId === "default" || !activeJob) return true;

    const { gapCount, coveragePercent } = cand.skillGap;
    if (skillGapFilter === "elite") {
      return gapCount === 0;
    } else if (skillGapFilter === "strong") {
      return gapCount <= 2;
    } else if (skillGapFilter === "moderate") {
      return gapCount <= 4;
    } else if (skillGapFilter === "high") {
      return coveragePercent >= 75;
    }
    return true; // "all"
  });

  // Sort: by chosen sort option if not default, else by match score descending if ranking job is active, else by recruitability index
  const filteredCandidates = [...afterSkillGapFilteredCandidates].sort((a, b) => {
    if (sortBy === "name") {
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      if (nameA < nameB) return sortOrder === "asc" ? -1 : 1;
      if (nameA > nameB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    }

    if (sortBy === "seniority") {
      const expA = a.profile?.years_of_experience || 0;
      const expB = b.profile?.years_of_experience || 0;
      return sortOrder === "asc" ? expA - expB : expB - expA;
    }

    if (sortBy === "last_updated") {
      const dateA = new Date(a.redrob_signals?.last_active_date || 0).getTime();
      const dateB = new Date(b.redrob_signals?.last_active_date || 0).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    }

    if (rankingJobId !== "default") {
      return b.matchScore - a.matchScore;
    }
    return b.recruitabilityIndex - a.recruitabilityIndex;
  });

  // Status Distribution Chart Data
  const statusCounts = filteredCandidates.reduce((acc, c) => {
    const status = c.status || "Applied";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusChartData = [
    { name: "Applied", count: statusCounts["Applied"] || 0, color: "#3b82f6" },
    { name: "Shortlisted", count: statusCounts["Shortlisted"] || 0, color: "#14b8a6" },
    { name: "Interviewing", count: statusCounts["Interviewing"] || 0, color: "#f59e0b" },
    { name: "Offer Extended", count: statusCounts["Offer Extended"] || 0, color: "#a855f7" },
    { name: "Rejected", count: statusCounts["Rejected"] || 0, color: "#ef4444" }
  ].filter(item => item.count > 0); // only show active categories to make it clean or show all with 0 counts? Usually showing all is fine, but filtering active or keeping all is clean if we set min height. Let's keep all 5 so it's a consistent layout, or keep all of them but let the user see the complete distribution. Let's keep all for visual structural consistency.

  const hasAnyStatuses = filteredCandidates.length > 0;

  // Select first automatically if none selected
  useEffect(() => {
    if (filteredCandidates.length > 0) {
      const alreadySelectedExists = filteredCandidates.some(c => c.id === selectedCandidate?.id);
      if (!alreadySelectedExists) {
        onSelectCandidate(filteredCandidates[0]);
      }
    }
  }, [filteredCandidates, selectedCandidate, onSelectCandidate]);

  // Set default job description id
  useEffect(() => {
    if (jobs.length > 0 && !localSelectedJobId) {
      setLocalSelectedJobId(jobs[0].id);
    }
  }, [jobs, localSelectedJobId]);

  const selectedWithScore = selectedCandidate ? candidatesWithMatchScores.find(c => c.id === selectedCandidate.id) : null;
  const currentSelectedScore = selectedWithScore?.matchScore ?? selectedCandidate?.recruitabilityIndex ?? 0;
  const currentSelectedBreakdown = selectedWithScore?.matchBreakdown ?? { skills: 0, exp: 0, title: 0, domain: 0 };

  return (
    <div className="h-[calc(100vh-5.5rem)] md:h-[calc(100vh-6rem)] lg:h-[calc(100vh-6.5rem)] flex flex-col md:flex-row bg-app-card border border-app-border rounded-2xl overflow-hidden shadow-sm animate-fade-in transition-colors duration-200">
      
      {/* LEFT SIDEBAR: Search, Filters, Candidate List */}
      <div className={`w-full md:w-[460px] lg:w-[485px] border-b md:border-b-0 md:border-r border-app-border flex flex-col h-full md:h-full bg-app-secondary-bg/50 ${
        mobileView === "list" ? "flex" : "hidden md:flex"
      }`}>
        
        {/* Candidates Pool Header with Sync Status */}
        <div className="p-4 pb-3 border-b border-app-border bg-app-card flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-indigo-600 dark:text-indigo-400">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-app-text-primary">Candidates Pool</h3>
              <p className="text-[9px] text-app-text-secondary/80 font-medium">
                {candidates.length} profiles loaded
              </p>
            </div>
          </div>
          
          {/* Sync Button & Status */}
          <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900 border border-app-border rounded-xl px-2.5 py-1 text-[10px] font-mono shadow-xs">
            {isSyncing ? (
              <div className="flex items-center space-x-1">
                <RefreshCw className="h-3 w-3 text-indigo-600 dark:text-indigo-400 animate-spin" />
                <span className="text-indigo-600 dark:text-indigo-400 font-bold animate-pulse">Syncing...</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleSync}
                className="flex items-center space-x-1 text-app-text-secondary hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors group cursor-pointer"
                title="Click to sync candidates with database"
              >
                <CheckCircle className="h-3 w-3 text-emerald-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors" />
                <span className="font-bold">{lastSynced ? `${lastSynced}` : "Just now"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Search header container */}
        <div className="p-3 pb-2.5 border-b border-app-border bg-app-card space-y-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-app-text-secondary/70" />
            <input
              type="text"
              placeholder="Search by name, skill, title..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 border border-app-border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-app-accent/20 focus:border-app-accent bg-app-card text-app-text-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Domain Select */}
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="w-full py-1.5 px-2 border border-app-border rounded-xl text-[11px] focus:outline-none bg-app-card text-app-text-primary font-medium"
            >
              {domains.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            {/* Hidden Gems filter toggle */}
            <button
              type="button"
              onClick={() => setHideGemsOnly(!hideGemsOnly)}
              className={`w-full py-1.5 px-2 border rounded-xl text-[11px] font-semibold transition-all flex items-center justify-center space-x-1 cursor-pointer ${
                hideGemsOnly 
                  ? "bg-amber-600 text-white border-amber-600" 
                  : "bg-app-card text-app-text-secondary border-app-border hover:bg-app-secondary-bg"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Hidden Gems</span>
            </button>
          </div>

          {/* Quick Action Row: Advanced Filters and Export PDF Side-by-Side */}
          <div className="grid grid-cols-2 gap-2">
            {/* Advanced Multi-Select Filters Toggle */}
            <button
              type="button"
              onClick={() => setIsFilterPanelExpanded(!isFilterPanelExpanded)}
              className="w-full flex items-center justify-between py-1.5 px-2.5 rounded-xl border border-app-border hover:bg-app-secondary-bg transition-colors cursor-pointer text-[11px] font-semibold text-app-text-primary bg-app-card"
            >
              <span className="flex items-center space-x-1">
                <Filter className="h-3 w-3 text-indigo-500" />
                <span>Filters</span>
                {(selectedDepartments.length > 0 || selectedSeniorityLevels.length > 0 || selectedSkills.length > 0) && (
                  <span className="bg-indigo-600 text-white rounded-full h-3.5 w-3.5 flex items-center justify-center text-[8px] font-bold">
                    {selectedDepartments.length + selectedSeniorityLevels.length + selectedSkills.length}
                  </span>
                )}
              </span>
              <span>
                {isFilterPanelExpanded ? (
                  <ChevronUp className="h-3 w-3 text-app-text-secondary" />
                ) : (
                  <ChevronDown className="h-3 w-3 text-app-text-secondary" />
                )}
              </span>
            </button>

            {/* Export Pool to PDF */}
            <button
              type="button"
              disabled={exportingPdf || filteredCandidates.length === 0}
              onClick={handleExportPoolPDF}
              className="w-full flex items-center justify-center space-x-1 py-1.5 border border-indigo-200 dark:border-indigo-900/60 rounded-xl text-[11px] font-bold text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-3 w-3" />
              <span>{exportingPdf ? "Exporting..." : `Export (${filteredCandidates.length})`}</span>
            </button>
          </div>

          <AnimatePresence>
            {isFilterPanelExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden space-y-3 pt-2 border-t border-app-border"
              >
                {/* Min Experience slider (now nested under advanced filters to save home dashboard space) */}
                <div className="space-y-1 bg-slate-50 dark:bg-slate-900/30 p-2 rounded-xl border border-app-border">
                  <div className="flex items-center justify-between text-[10px] text-app-text-secondary font-bold uppercase tracking-wider font-mono">
                    <span>Min Experience</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">{minExp} yrs</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    step="1"
                    value={minExp}
                    onChange={(e) => setMinExp(Number(e.target.value))}
                    className="w-full accent-indigo-600 h-1 bg-app-secondary-bg rounded-lg cursor-pointer"
                  />
                </div>

                {/* Departments Selector */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-bold text-app-text-secondary/80 block tracking-wider">
                      Department ({selectedDepartments.length} selected)
                    </label>
                    {selectedDepartments.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedDepartments([])}
                        className="text-[9px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {availableDepartments.map(dept => {
                      const isDeptSelected = selectedDepartments.includes(dept);
                      return (
                        <button
                          key={dept}
                          type="button"
                          onClick={() => {
                            setSelectedDepartments(prev => 
                              prev.includes(dept) ? prev.filter(d => d !== dept) : [...prev, dept]
                            );
                          }}
                          className={`text-[9px] px-2 py-0.5 rounded-full font-semibold transition-all border cursor-pointer ${
                            isDeptSelected 
                              ? "bg-indigo-600 text-white border-indigo-600" 
                              : "bg-app-secondary-bg text-app-text-secondary border-app-border hover:bg-slate-200/55 dark:hover:bg-slate-800"
                          }`}
                        >
                          {dept}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Seniority Selector */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-bold text-app-text-secondary/80 block tracking-wider">
                      Seniority Level ({selectedSeniorityLevels.length} selected)
                    </label>
                    {selectedSeniorityLevels.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedSeniorityLevels([])}
                        className="text-[9px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {availableSeniorityLevels.map(lvl => {
                      const isLvlSelected = selectedSeniorityLevels.includes(lvl);
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => {
                            setSelectedSeniorityLevels(prev => 
                              prev.includes(lvl) ? prev.filter(l => l !== lvl) : [...prev, lvl]
                            );
                          }}
                          className={`text-[9px] px-2 py-0.5 rounded-full font-semibold transition-all border cursor-pointer ${
                            isLvlSelected 
                              ? "bg-teal-600 text-white border-teal-600" 
                              : "bg-app-secondary-bg text-app-text-secondary border-app-border hover:bg-slate-200/55 dark:hover:bg-slate-800"
                          }`}
                        >
                          {lvl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Skills Selector */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] uppercase font-bold text-app-text-secondary/80 block tracking-wider">
                      Skills Filter ({selectedSkills.length} selected)
                    </label>
                    {selectedSkills.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedSkills([])}
                        className="text-[9px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto p-1.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-app-border">
                    {topSkills.map(skill => {
                      const isSkillSelected = selectedSkills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => {
                            setSelectedSkills(prev => 
                              prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
                            );
                          }}
                          className={`text-[9px] px-2 py-0.5 rounded font-semibold transition-all border cursor-pointer ${
                            isSkillSelected 
                              ? "bg-purple-600 text-white border-purple-600 animate-fade-in" 
                              : "bg-app-card text-app-text-secondary border-app-border hover:bg-slate-200/55 dark:hover:bg-slate-800"
                          }`}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Reset all advanced filters */}
                {(selectedDepartments.length > 0 || selectedSeniorityLevels.length > 0 || selectedSkills.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDepartments([]);
                      setSelectedSeniorityLevels([]);
                      setSelectedSkills([]);
                    }}
                    className="w-full text-center py-1 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg text-[10px] font-bold border border-rose-100 dark:border-rose-950 hover:bg-rose-100 transition-colors cursor-pointer"
                  >
                    Reset All Multi-Select Filters
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* List of candidates scrollable */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* Sticky selection status bar */}
          {filteredCandidates.length > 0 && (
            <div className="bg-slate-50/90 border-b border-app-border p-3 px-4 flex items-center justify-between text-xs font-medium shrink-0 sticky top-0 z-10 backdrop-blur-xs select-none">
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    const allFilteredIds = filteredCandidates.map(c => c.id);
                    const allSelected = allFilteredIds.every(id => selectedCandidateIds.includes(id));
                    if (allSelected) {
                      setSelectedCandidateIds(prev => prev.filter(id => !allFilteredIds.includes(id)));
                    } else {
                      setSelectedCandidateIds(prev => {
                        const next = [...prev];
                        allFilteredIds.forEach(id => {
                          if (!next.includes(id)) next.push(id);
                        });
                        return next;
                      });
                    }
                  }}
                  className="text-[10px] text-indigo-600 hover:text-indigo-800 font-bold uppercase tracking-wider bg-white border border-gray-200 p-1 px-2 rounded-lg cursor-pointer transition-colors shadow-xs"
                >
                  {filteredCandidates.every(c => selectedCandidateIds.includes(c.id)) ? "Deselect All" : "Select All"}
                </button>

                <span className="text-gray-500 text-[10px] font-bold font-mono">
                  {selectedCandidateIds.length} SELECTED
                </span>
              </div>

              {selectedCandidateIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsBulkDrawerOpen(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] uppercase tracking-wider p-1 py-1.5 px-3 rounded-lg flex items-center space-x-1 cursor-pointer shadow-sm transition-all animate-pulse"
                >
                  <span>Bulk Actions</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}



          {/* Column/Sort Headers resembling a table */}
          {filteredCandidates.length > 0 && (
            <div className="bg-slate-50 border-b border-app-border py-2 px-3 flex items-center text-[10px] font-bold text-app-text-secondary/80 select-none shrink-0 relative overflow-x-auto min-w-full">
              
              {/* Col 1 */}
              <div 
                className="relative flex items-center justify-between group/col pr-4 shrink-0" 
                style={{ width: colWidths.name }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (sortBy === "name") {
                      setSortOrder(prev => prev === "asc" ? "desc" : "asc");
                    } else {
                      setSortBy("name");
                      setSortOrder("asc");
                    }
                  }}
                  className={`flex items-center space-x-1 hover:text-indigo-650 transition-colors cursor-pointer ${
                    sortBy === "name" ? "text-indigo-650 font-extrabold" : "text-gray-400"
                  }`}
                >
                  <span>NAME / TITLE</span>
                  {sortBy === "name" ? (
                    <span className="font-mono text-[9px]">{sortOrder === "asc" ? "▲" : "▼"}</span>
                  ) : (
                    <span className="text-[8px] opacity-40">↕</span>
                  )}
                </button>
                
                {/* Resize Handle */}
                <div
                  onMouseDown={(e) => handleMouseDown(e, 'name')}
                  className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-indigo-500/30 transition-all z-20 border-r border-dashed border-gray-300 hover:border-solid hover:border-indigo-500"
                  title="Drag to resize column"
                />
              </div>

              {/* Col 2 */}
              <div 
                className="relative flex items-center justify-between group/col pl-2 pr-4 shrink-0" 
                style={{ width: colWidths.seniority }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (sortBy === "seniority") {
                      setSortOrder(prev => prev === "asc" ? "desc" : "asc");
                    } else {
                      setSortBy("seniority");
                      setSortOrder("desc");
                    }
                  }}
                  className={`flex items-center space-x-1 hover:text-indigo-650 transition-colors cursor-pointer ${
                    sortBy === "seniority" ? "text-indigo-650 font-extrabold" : "text-gray-400"
                  }`}
                >
                  <span>SENIORITY</span>
                  {sortBy === "seniority" ? (
                    <span className="font-mono text-[9px]">{sortOrder === "asc" ? "▲" : "▼"}</span>
                  ) : (
                    <span className="text-[8px] opacity-40">↕</span>
                  )}
                </button>

                {/* Resize Handle */}
                <div
                  onMouseDown={(e) => handleMouseDown(e, 'seniority')}
                  className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-indigo-500/30 transition-all z-20 border-r border-dashed border-gray-300 hover:border-solid hover:border-indigo-500"
                  title="Drag to resize column"
                />
              </div>

              {/* Col 3 */}
              <div 
                className="relative flex items-center justify-between group/col pl-2 pr-4 shrink-0" 
                style={{ width: colWidths.updated }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (sortBy === "last_updated") {
                      setSortOrder(prev => prev === "asc" ? "desc" : "asc");
                    } else {
                      setSortBy("last_updated");
                      setSortOrder("desc");
                    }
                  }}
                  className={`flex items-center space-x-1 hover:text-indigo-650 transition-colors cursor-pointer ${
                    sortBy === "last_updated" ? "text-indigo-650 font-extrabold" : "text-gray-400"
                  }`}
                >
                  <span>UPDATED</span>
                  {sortBy === "last_updated" ? (
                    <span className="font-mono text-[9px]">{sortOrder === "asc" ? "▲" : "▼"}</span>
                  ) : (
                    <span className="text-[8px] opacity-40">↕</span>
                  )}
                </button>

                {/* Resize Handle */}
                <div
                  onMouseDown={(e) => handleMouseDown(e, 'updated')}
                  className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-indigo-500/30 transition-all z-20 border-r border-dashed border-gray-300 hover:border-solid hover:border-indigo-500"
                  title="Drag to resize column"
                />
              </div>

              {sortBy !== "default" && (
                <button
                  type="button"
                  onClick={() => {
                    setSortBy("default");
                    setSortOrder("desc");
                    setColWidths({ name: 180, seniority: 120, updated: 120 });
                  }}
                  className="text-indigo-650 hover:underline text-[9px] font-bold cursor-pointer transition-all pl-1.5 border-l border-gray-200 ml-auto"
                >
                  RESET
                </button>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {filteredCandidates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <UserSquare2 className="h-10 w-10 text-gray-300 mb-2" />
                <p className="text-xs text-gray-500 font-medium">No candidates fit your active filters.</p>
                <button 
                  onClick={() => {
                    setQuery("");
                    setSelectedDomain("All Domains");
                    setMinExp(0);
                    setHideGemsOnly(false);
                    setRankingJobId("default");
                  }}
                  className="text-[11px] text-indigo-600 font-bold underline mt-1 cursor-pointer"
                >
                  Reset active filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 bg-white">
                {filteredCandidates.map((cand) => {
                  const isSelected = selectedCandidate?.id === cand.id;
                  const isChecked = selectedCandidateIds.includes(cand.id);
                  return (
                    <div
                      key={cand.id}
                      onClick={() => {
                        onSelectCandidate(cand);
                        setMobileView("details");
                      }}
                      className={`py-1.5 px-3 cursor-pointer hover:bg-slate-50 transition-colors flex flex-col space-y-1 border-b border-gray-150/40 relative min-w-full overflow-hidden ${
                        isSelected ? "border-l-4 border-indigo-600 bg-indigo-50/10" : "border-l-4 border-transparent"
                      }`}
                    >
                      {/* Flex layout resembling table columns */}
                      <div className="flex items-start text-xs min-w-max md:min-w-0">
                        
                        {/* Col 1: NAME / TITLE */}
                        <div 
                          className="flex flex-col pr-4 shrink-0 overflow-hidden" 
                          style={{ width: colWidths.name }}
                        >
                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCandidateIds(prev => 
                                  prev.includes(cand.id)
                                    ? prev.filter(id => id !== cand.id)
                                    : [...prev, cand.id]
                                );
                              }}
                              className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all cursor-pointer ${
                                isChecked 
                                  ? "bg-indigo-600 border-indigo-600 text-white" 
                                  : "border-gray-300 bg-white hover:border-indigo-400"
                              }`}
                            >
                              {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </button>

                            <div className="relative group inline-block max-w-full truncate">
                              <h4 className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate font-sans hover:text-indigo-650 dark:hover:text-indigo-400 cursor-help inline-flex items-center space-x-0.5 hover:underline hover:decoration-dashed hover:decoration-indigo-400 decoration-1">
                                <span className="truncate">{highlightText(cand.name, query)}</span>
                                <span className="text-[9px] text-gray-300 dark:text-gray-600 group-hover:text-indigo-400 transition-colors">ⓘ</span>
                              </h4>

                              {/* Hover mini-popover */}
                              <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-xl p-3.5 space-y-2.5 z-50 hidden group-hover:block pointer-events-none text-left animate-fade-in">
                                <div className="border-b border-slate-100 dark:border-slate-800 pb-1.5">
                                  <h5 className="text-[11px] font-bold text-slate-900 dark:text-slate-100">{highlightText(cand.name, query)} Profile Overview</h5>
                                  <p className="text-[9px] text-slate-500 dark:text-slate-400 font-medium truncate">{highlightText(cand.title, query)}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-[10px]">
                                  <div className="bg-slate-50/50 dark:bg-slate-800/40 p-1.5 rounded-lg border border-slate-100 dark:border-slate-800/80">
                                    <span className="text-slate-400 dark:text-slate-500 block text-[8px] uppercase font-mono font-bold">Recruitability</span>
                                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{cand.recruitabilityIndex}%</span>
                                  </div>
                                  <div className="bg-slate-50/50 dark:bg-slate-800/40 p-1.5 rounded-lg border border-slate-100 dark:border-slate-800/80">
                                    <span className="text-slate-400 dark:text-slate-500 block text-[8px] uppercase font-mono font-bold">Resume Strength</span>
                                    <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{cand.resumeStrength}%</span>
                                  </div>
                                  <div className="bg-slate-50/50 dark:bg-slate-800/40 p-1.5 rounded-lg border border-slate-100 dark:border-slate-800/80">
                                    <span className="text-slate-400 dark:text-slate-500 block text-[8px] uppercase font-mono font-bold">Growth Potential</span>
                                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{cand.growthPotential}%</span>
                                  </div>
                                  <div className="bg-slate-50/50 dark:bg-slate-800/40 p-1.5 rounded-lg border border-slate-100 dark:border-slate-800/80">
                                    <span className="text-slate-400 dark:text-slate-500 block text-[8px] uppercase font-mono font-bold">Hidden Gem Score</span>
                                    <span className="font-mono font-bold text-purple-600 dark:text-purple-400">{cand.hiddenGemScore}%</span>
                                  </div>
                                </div>

                                <div className="bg-indigo-50/40 dark:bg-indigo-950/20 p-2 rounded-lg border border-indigo-100/50 dark:border-indigo-900/30 space-y-1">
                                  <span className="text-[8px] text-indigo-800 dark:text-indigo-300 font-bold uppercase tracking-wider font-mono block">Recent Status Update</span>
                                  <div className="flex items-center justify-between text-[9px] font-medium text-slate-700 dark:text-slate-300">
                                    <span className="flex items-center space-x-1">
                                      <span className={`h-1.5 w-1.5 rounded-full ${
                                        cand.status === "Offer Extended" ? "bg-purple-500" :
                                        cand.status === "Interviewing" ? "bg-amber-500 animate-pulse" :
                                        cand.status === "Applied" ? "bg-blue-500" :
                                        cand.status === "Shortlisted" ? "bg-teal-500" :
                                        "bg-rose-500"
                                      }`} />
                                      <span className="font-bold">{cand.status || "Applied"}</span>
                                    </span>
                                    {cand.redrob_signals?.last_active_date && (
                                      <span className="text-slate-400 dark:text-slate-500 font-mono font-bold">{cand.redrob_signals.last_active_date}</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate pl-5.5 mt-0.5 flex items-center gap-1.5">
                            <span className="truncate">{highlightText(cand.title, query)}</span>
                            <span className="text-gray-300 font-normal select-none">•</span>
                            <span className="text-[9px] text-gray-400 truncate flex items-center gap-0.5 shrink-0">
                              <MapPin className="h-2.5 w-2.5 text-gray-400 shrink-0" />
                              {highlightText(cand.profile.location, query)}
                            </span>
                          </p>
                        </div>

                        {/* Col 2: SENIORITY */}
                        <div 
                          className="flex flex-col pr-4 shrink-0 overflow-hidden" 
                          style={{ width: colWidths.seniority }}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200 shrink-0">
                              {cand.profile.years_of_experience} yrs exp
                            </span>
                            {cand.status && (
                              <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider font-mono border inline-block shrink-0 ${
                                cand.status === "Offer Extended" ? "bg-purple-50 text-purple-700 border-purple-100" :
                                cand.status === "Interviewing" ? "bg-amber-50 text-amber-700 border-amber-100 animate-pulse" :
                                cand.status === "Applied" ? "bg-blue-50 text-blue-700 border-blue-100" :
                                cand.status === "Shortlisted" ? "bg-teal-50 text-teal-700 border-teal-100" :
                                "bg-rose-50 text-rose-700 border-rose-100"
                              }`}>
                                {cand.status}
                              </span>
                            )}
                          </div>
                          
                          <span className="text-[9px] text-gray-400 truncate block mt-0.5">
                            {highlightText(cand.domain, query)}
                          </span>
                        </div>

                        {/* Col 3: UPDATED / SCORE */}
                        <div 
                          className="flex flex-col pr-4 shrink-0 overflow-hidden" 
                          style={{ width: colWidths.updated }}
                        >
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-mono font-bold">
                            {cand.redrob_signals?.last_active_date || "N/A"}
                          </span>

                          <div className="mt-0.5">
                            <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full border inline-block ${
                              rankingJobId !== "default"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                : "bg-indigo-50 text-indigo-700 border-indigo-100"
                            }`}>
                              {rankingJobId !== "default" ? `${cand.matchScore}%` : `${cand.recruitabilityIndex}%`}
                            </span>
                          </div>
                        </div>

                      </div>

                      {/* Skill & Custom Tags Row (drawn nicely underneath) */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-dashed border-gray-100">
                        {cand.tags && cand.tags.map(tag => (
                          <span key={tag} className="text-[8px] bg-indigo-50 text-indigo-600 border border-indigo-100/60 px-1.5 py-0.2 rounded-full font-bold">
                            #{tag}
                          </span>
                        ))}
                        {cand.assignedJobs && cand.assignedJobs.length > 0 && (
                          <span className="text-[8px] bg-emerald-50 text-emerald-600 border border-emerald-100 px-1.5 py-0.2 rounded-full font-bold">
                            Assigned
                          </span>
                        )}

                        {cand.skills.slice(0, 2).map(s => (
                          <span key={s} className="text-[8px] bg-slate-50 text-slate-500 border border-slate-100 px-1 rounded">
                            {highlightText(s, query)}
                          </span>
                        ))}
                        {cand.skills.length > 2 && (
                          <span className="text-[8px] text-gray-400 pt-0.5 font-semibold">
                            +{cand.skills.length - 2} more
                          </span>
                        )}

                        {/* Quick View Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuickViewCandidate(cand);
                          }}
                          className="ml-auto text-[10px] text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 font-bold flex items-center space-x-1 border border-indigo-150 dark:border-indigo-900 px-2 py-0.5 rounded hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 transition-colors cursor-pointer"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Quick View</span>
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Rich Candidate Details */}
      <div className={`flex-1 overflow-y-auto bg-slate-50/30 ${
        mobileView === "details" ? "block" : "hidden md:block"
      }`}>
        {selectedCandidate ? (
          <div className="p-6 md:p-8 space-y-8 animate-fade-in">
            
            {/* Mobile Back Button */}
            <div className="md:hidden mb-1 flex items-center">
              <button
                type="button"
                onClick={() => setMobileView("list")}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/60 dark:text-indigo-400 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs border border-indigo-100/50 dark:border-indigo-900/30"
              >
                <ArrowLeft className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Back to Candidates Pool</span>
              </button>
            </div>
            
            {/* Direct Header metadata card */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-gray-100">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-gray-400 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded">
                      {selectedCandidate.id}
                    </span>
                    <span className="text-[11px] bg-teal-50 text-teal-800 font-bold px-2 rounded font-mono uppercase tracking-wider">
                      {selectedCandidate.domain}
                    </span>
                    {selectedCandidate.hiddenGemScore >= 75 && (
                      <span className="text-[11px] bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded-full flex items-center space-x-0.5">
                        <Sparkles className="h-3 w-3" />
                        <span>Hidden Gem</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-sans text-xl font-bold tracking-tight text-gray-950">
                      {selectedCandidate.name}
                    </h2>
                    <p className="text-xs font-medium text-slate-600 mt-1">
                      {selectedCandidate.title} at {selectedCandidate.profile.current_company}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-400">
                    <span className="flex items-center space-x-1">
                      <MapPin className="h-3.5 w-3.5 text-gray-400" />
                      <span>{selectedCandidate.profile.location}, {selectedCandidate.profile.country}</span>
                    </span>
                    <span>|</span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      <span>{selectedCandidate.profile.years_of_experience} yrs of experience</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="inline-flex items-center space-x-1.5 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-xl text-xs text-slate-600 font-mono">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span>{selectedCandidate.email}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(selectedCandidate.email);
                        success(`Copied ${selectedCandidate.name}'s email address to clipboard!`, "Email Copied");
                      }}
                      className="inline-flex items-center space-x-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100/60 px-2.5 py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Copy Email</span>
                    </button>
                  </div>


                </div>

                {/* Simulation / Boardroom Call to action */}
                <div className="bg-slate-50/50 p-4 border border-gray-100 rounded-2xl flex flex-col space-y-2 lg:w-72">
                  <h5 className="text-[10px] uppercase tracking-wider font-bold text-gray-400 font-sans">
                    Evaluate for Role:
                  </h5>
                  <select
                    value={localSelectedJobId}
                    onChange={(e) => setLocalSelectedJobId(e.target.value)}
                    className="w-full text-xs p-2 border border-gray-200 bg-white text-gray-700 rounded-xl accent-indigo-600 focus:outline-none"
                  >
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.title}</option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => {
                        onStartBoardroomDebate(selectedCandidate.id, localSelectedJobId);
                        onNavigateToTab("Boardroom");
                      }}
                      disabled={!localSelectedJobId}
                      className="rounded-xl bg-slate-900 border border-slate-950 text-white py-2 text-center text-[11px] font-bold hover:bg-slate-800 cursor-pointer flex items-center justify-center space-x-1"
                    >
                      <MessageSquareShare className="h-3.5 w-3.5" />
                      <span>Interview</span>
                    </button>
                    <button
                      onClick={() => {
                        onRunSimulation(selectedCandidate.id, localSelectedJobId);
                        onNavigateToTab("Simulator");
                      }}
                      disabled={!localSelectedJobId}
                      className="rounded-xl bg-indigo-600 text-white py-2 text-center text-[11px] font-bold hover:bg-indigo-500 cursor-pointer flex items-center justify-center space-x-1"
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>Simulate</span>
                    </button>
                  </div>

                  <button
                    onClick={() => handleExportCandidatePDF(selectedCandidate)}
                    disabled={exportingPdf}
                    className="w-full rounded-xl border border-gray-200 bg-white hover:bg-slate-50 text-slate-800 py-2 text-center text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center space-x-1 shadow-sm"
                  >
                    <Download className="h-3.5 w-3.5 text-indigo-600" />
                    <span>{exportingPdf ? "Exporting Profile..." : "Export Candidate PDF"}</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Semantic Breakdown alignment card */}
              {rankingJobId !== "default" && activeJob && (
                <div className="mt-4 p-5 rounded-2xl bg-emerald-50/10 border border-emerald-100/50 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 font-sans">
                      <Sparkles className="h-4 w-4 text-emerald-600" />
                      <span>Semantic Fit Breakdown to {activeJob.title}</span>
                    </span>
                    <span className="text-xs font-mono font-black text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                      {currentSelectedScore}% Overall Match
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                        <span>Skills (40%)</span>
                        <span>{currentSelectedBreakdown.skills}%</span>
                      </div>
                      <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${currentSelectedBreakdown.skills}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                        <span>Experience (20%)</span>
                        <span>{currentSelectedBreakdown.exp}%</span>
                      </div>
                      <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${currentSelectedBreakdown.exp}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                        <span>Title Match (20%)</span>
                        <span>{currentSelectedBreakdown.title}%</span>
                      </div>
                      <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${currentSelectedBreakdown.title}%` }}></div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                        <span>Domain Fit (20%)</span>
                        <span>{currentSelectedBreakdown.domain}%</span>
                      </div>
                      <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${currentSelectedBreakdown.domain}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Detailed Skill-Gap Analysis & Alignment Matrix */}
              {rankingJobId !== "default" && activeJob ? (
                (() => {
                  const details = getSkillGapDetails(selectedCandidate, activeJob);
                  return (
                    <div className="p-6 rounded-3xl border border-gray-100 bg-slate-50/20 shadow-sm space-y-5 animate-fade-in text-left">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200">
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-gray-950 uppercase font-sans tracking-wider flex items-center space-x-1.5">
                            <span className="text-indigo-600">🎯</span>
                            <span>Candidate Skill-Gap Analysis</span>
                          </h4>
                          <p className="text-[11px] text-gray-500">
                            Comprehensive alignment of {selectedCandidate.name}'s verified skillset against <span className="font-semibold text-gray-700">{activeJob.title}</span>.
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 shrink-0">
                          <div className="text-right">
                            <span className="text-[10px] uppercase font-mono font-bold text-gray-400 block">Coverage</span>
                            <span className="text-sm font-bold text-indigo-600 font-mono">{details.coveragePercent}% Match</span>
                          </div>
                          <div className="text-right border-l pl-2 border-gray-200">
                            <span className="text-[10px] uppercase font-mono font-bold text-gray-400 block">Gaps</span>
                            <span className={`text-sm font-bold font-mono ${details.gapCount === 0 ? "text-emerald-600" : "text-amber-600"}`}>
                              {details.gapCount} {details.gapCount === 1 ? "Gap" : "Gaps"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Visual Progress Bar for coverage */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                          <span>SKILL REQUIREMENT METRIC</span>
                          <span>{details.matched.length} of {activeJob.skillsAndTech.length} skills matched</span>
                        </div>
                        <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                          <div 
                            className="h-full bg-indigo-600 transition-all duration-500" 
                            style={{ width: `${details.coveragePercent}%` }}
                          />
                          <div 
                            className="h-full bg-amber-200 transition-all duration-500" 
                            style={{ width: `${100 - details.coveragePercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Three-Column Grid: Matches, Gaps, and Extras */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Column 1: Matched Skills (Green) */}
                        <div className="rounded-2xl border border-emerald-150 bg-emerald-50/10 p-4 space-y-3 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-1.5 text-emerald-800 font-bold text-[11px] uppercase tracking-wider">
                              <span className="p-1 bg-emerald-100 rounded-lg text-emerald-600 leading-none">✓</span>
                              <span>Matched Skills ({details.matched.length})</span>
                            </div>
                            {details.matched.length === 0 ? (
                              <p className="text-[10px] text-gray-400 italic">No matching skills found in the profile.</p>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {details.matched.map(skill => {
                                  const original = selectedCandidate.skills_raw.find(s => s.name.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(s.name.toLowerCase()));
                                  const score = original ? selectedCandidate.redrob_signals.skill_assessment_scores[original.name] : null;
                                  return (
                                    <span key={skill} className="text-[10px] bg-emerald-100/40 text-emerald-900 px-2 py-0.5 rounded-lg font-medium flex items-center space-x-1 border border-emerald-100">
                                      <span>{skill}</span>
                                      {score && <span className="font-mono text-[8px] bg-emerald-600 text-white px-1 rounded-sm">{score}%</span>}
                                    </span>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Column 2: Gaps / Missing (Amber) */}
                        <div className="rounded-2xl border border-amber-150 bg-amber-50/10 p-4 space-y-3 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-1.5 text-amber-850 font-bold text-[11px] uppercase tracking-wider">
                              <span className="p-1 bg-amber-100 rounded-lg text-amber-600 leading-none">✗</span>
                              <span>Missing Gaps ({details.missing.length})</span>
                            </div>
                            {details.missing.length === 0 ? (
                              <p className="text-[10px] text-emerald-700 font-medium">Perfect! Verified profile satisfies all job requirements.</p>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {details.missing.map(skill => (
                                  <span key={skill} className="text-[10px] bg-amber-100/40 text-amber-900 px-2 py-0.5 rounded-lg font-medium border border-amber-100">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          {details.missing.length > 0 && (
                            <div className="text-[10px] text-amber-800 leading-relaxed pt-2 border-t border-amber-100/50 italic">
                              💡 Action: Setup a custom assessment challenge in the Simulator for {details.missing.slice(0, 2).join(" & ")}.
                            </div>
                          )}
                        </div>

                        {/* Column 3: Bonus Skills */}
                        <div className="rounded-2xl border border-indigo-150 bg-indigo-50/5 p-4 space-y-3 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-1.5 text-indigo-900 font-bold text-[11px] uppercase tracking-wider">
                              <span className="p-1 bg-indigo-100 rounded-lg text-indigo-600 leading-none">★</span>
                              <span>Bonus Profile Skills ({details.bonus.length})</span>
                            </div>
                            {details.bonus.length === 0 ? (
                              <p className="text-[10px] text-gray-400 italic">No extra non-essential skills listed.</p>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {details.bonus.slice(0, 6).map(skill => (
                                  <span key={skill} className="text-[10px] bg-indigo-50/50 text-indigo-700 px-2 py-0.5 rounded-lg font-medium border border-indigo-100/50">
                                    {skill}
                                  </span>
                                ))}
                                {details.bonus.length > 6 && (
                                  <span className="text-[9px] text-gray-400 font-bold self-center pl-1">
                                    +{details.bonus.length - 6} more
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="p-5 rounded-2xl bg-indigo-50/20 border border-indigo-100/40 text-left space-y-2 animate-fade-in">
                  <div className="flex items-center space-x-2 text-indigo-950 font-bold text-xs">
                    <span className="p-1 bg-indigo-50 border border-indigo-150 rounded-xl text-indigo-600">💡</span>
                    <span>Pro Tip: Enable Semantic Position Alignment</span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Select a target job in the <span className="font-semibold text-gray-700">"Rank against Position semantically"</span> dropdown on the left sidebar to automatically trigger a live side-by-side skill-gap analysis for {selectedCandidate.name} showing matches, missing gaps, and bonus skills.
                  </p>
                </div>
              )}

              {/* Professional Bio */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-gray-900 uppercase font-sans tracking-wider">Candidate Bio / Summary</h3>
                <p className="text-xs text-gray-600 leading-relaxed text-justify">
                  {selectedCandidate.bio}
                </p>
              </div>
            </div>

            {/* TAB PANEL: Switch between Profile Schema, Career DNA */}
            <div className="space-y-6">
              <h3 className="font-sans text-sm font-bold text-gray-900 uppercase tracking-wider">
                Redrob Verified Signals Map
              </h3>
              <CareerDNAView candidate={selectedCandidate} />
            </div>

            {/* Career History timeline */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm space-y-6">
              <div className="flex items-center space-x-2">
                <Briefcase className="h-4 w-4 text-indigo-600" />
                <h3 className="text-xs font-bold text-gray-900 uppercase font-sans tracking-wider">Career Timeline</h3>
              </div>

              <div className="relative pl-6 border-l-2 border-gray-100 space-y-6">
                {selectedCandidate.career_history.map((ch, idx) => (
                  <div key={idx} className="relative">
                    {/* Circle marker */}
                    <span className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 ${ch.is_current ? "bg-indigo-600 border-indigo-200 ring-4 ring-indigo-50" : "bg-white border-gray-300"}`}></span>
                    
                    <div className="space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs">
                        <h4 className="font-bold text-gray-950">
                          {ch.title}
                        </h4>
                        <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full mt-1 sm:mt-0">
                          {ch.duration_months} months
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 font-medium font-sans">
                        {ch.company} | <span className="text-gray-400">{ch.company_size} | {ch.industry}</span>
                      </p>

                      <p className="text-xs text-gray-400 font-mono">
                        {ch.start_date} to {ch.end_date || "Present"}
                      </p>

                      <p className="text-xs text-gray-600 leading-relaxed mt-2 text-justify">
                        {ch.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Education Schema */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm space-y-6">
              <div className="flex items-center space-x-2">
                <GraduationCap className="h-4 w-4 text-indigo-600" />
                <h3 className="text-xs font-bold text-gray-900 uppercase font-sans tracking-wider">Education</h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {selectedCandidate.education_raw.map((edu, idx) => (
                  <div key={idx} className="p-4 border border-gray-100 rounded-2xl space-y-2 bg-slate-50/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-900">{edu.institution}</span>
                      <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${
                        edu.tier === "tier_1" 
                          ? "bg-rose-50 text-rose-700 border-rose-100" 
                          : (edu.tier === "tier_2" ? "bg-indigo-50 text-indigo-700 border-indigo-100" : "bg-gray-50 text-gray-500 border-gray-200")
                      }`}>
                        {edu.tier}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 font-medium">
                      {edu.degree} in {edu.field_of_study}
                    </p>

                    <p className="text-xs text-gray-400 font-mono">
                      Class of {edu.end_year} | Grade: {edu.grade || "N/A"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Skills scores */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm space-y-6">
              <div className="flex items-center space-x-2">
                <Code2 className="h-4 w-4 text-teal-600" />
                <h3 className="text-xs font-bold text-gray-900 uppercase font-sans tracking-wider">Verified Skill Matrix</h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {selectedCandidate.skills_raw.map((s, idx) => {
                  const score = selectedCandidate.redrob_signals.skill_assessment_scores[s.name];
                  return (
                    <div key={idx} className="p-3.5 border border-gray-100 rounded-2xl flex flex-col justify-between space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-800 truncate max-w-[120px]" title={s.name}>
                          {s.name}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded capitalize ${
                          s.proficiency === "expert" || s.proficiency === "advanced" 
                            ? "bg-indigo-50 text-indigo-700" 
                            : "bg-slate-100 text-slate-500"
                        }`}>
                          {s.proficiency}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-gray-400">
                          <span>Verified Assessment</span>
                          <span className="font-bold text-indigo-600 font-mono">{score ? `${score}%` : "Not taken"}</span>
                        </div>
                        {score && (
                          <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${score}%` }}></div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between text-[10px] text-gray-400 border-t border-gray-55 pt-2 font-mono">
                        <span>Endorsements</span>
                        <span>{s.endorsements} 👍</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Redrob Signals summary details */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm space-y-6">
              <div className="flex items-center space-x-2">
                <Sliders className="h-4 w-4 text-indigo-600" />
                <h3 className="text-xs font-bold text-gray-900 uppercase font-sans tracking-wider">Recruiting Metrical Logs</h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
                <div className="p-4 border border-gray-50 bg-slate-50/10 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-sans tracking-wider font-bold">Commute/Work Mode</span>
                  <p className="text-xs font-bold capitalize text-gray-800">{selectedCandidate.redrob_signals.preferred_work_mode}</p>
                </div>

                <div className="p-4 border border-gray-50 bg-slate-50/10 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-sans tracking-wider font-bold">Willing to Relocate</span>
                  <p className="text-xs font-bold text-gray-800">{selectedCandidate.redrob_signals.willing_to_relocate ? "Yes" : "No"}</p>
                </div>

                <div className="p-4 border border-gray-50 bg-slate-50/10 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-sans tracking-wider font-bold font-bold">Notice Period</span>
                  <p className="text-xs font-bold text-gray-800">{selectedCandidate.redrob_signals.notice_period_days} Days</p>
                </div>

                <div className="p-4 border border-gray-50 bg-slate-50/10 rounded-2xl text-center space-y-1">
                  <span className="text-[10px] text-gray-400 uppercase font-sans tracking-wider font-bold">Expected LPA Salary</span>
                  <p className="text-xs font-bold text-gray-800">
                    ₹{selectedCandidate.redrob_signals.expected_salary_range_inr_lpa.min} - {selectedCandidate.redrob_signals.expected_salary_range_inr_lpa.max} LPA
                  </p>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center h-full">
            <UserSquare2 className="h-12 w-12 text-gray-300 animate-pulse" />
            <h3 className="text-sm font-semibold text-gray-900 mt-2">No candidate selected</h3>
            <p className="text-xs text-gray-400 max-w-sm leading-relaxed mt-1">Select a candidate on the left to inspect professional histories, verification marks, and compute career index trends.</p>
          </div>
        )}
      </div>

      {/* BULK ACTIONS DRAWER (Slide-over) */}
      <AnimatePresence>
        {isBulkDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBulkDrawerOpen(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />

            {/* Slide-over Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-55 border-l border-gray-200 flex flex-col font-sans"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-slate-50">
                <div className="space-y-1">
                  <h3 className="font-bold text-gray-900 text-xs uppercase font-mono tracking-wide flex items-center gap-1.5">
                    <CheckSquare className="h-4 w-4 text-indigo-600" />
                    <span>Bulk Action Terminal</span>
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    Applying changes to <strong className="text-indigo-600">{selectedCandidateIds.length}</strong> selected candidate profiles.
                  </p>
                </div>
                <button
                  onClick={() => setIsBulkDrawerOpen(false)}
                  className="p-1.5 hover:bg-gray-200 rounded-full text-gray-400 hover:text-gray-600 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* List of affected candidates */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider font-mono text-slate-400">Affected Candidates ({selectedCandidateIds.length})</label>
                  <div className="max-h-28 overflow-y-auto border border-gray-200 rounded-xl p-2.5 bg-slate-50/50 flex flex-wrap gap-1.5">
                    {selectedCandidateIds.map(id => {
                      const c = candidates.find(cand => cand.id === id);
                      return (
                        <span key={id} className="text-[9px] bg-white border border-gray-200 rounded-lg p-1 px-2 font-mono flex items-center space-x-1.5 shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                          <span className="font-bold text-gray-700">{c?.name || id}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-5 space-y-6">
                  
                  {/* Option 1: Tag Candidates */}
                  <div className="space-y-3 p-4 border border-indigo-100 rounded-2xl bg-indigo-50/10">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                        <Tag className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-gray-900">Tag Candidates</span>
                    </div>
                    <p className="text-[11px] text-gray-500 leading-normal">
                      Append a shared compliance or technology classification tag across these candidate profiles.
                    </p>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="e.g. Qualified, Sourced, High-Priority"
                        value={bulkTag}
                        onChange={(e) => setBulkTag(e.target.value)}
                        className="flex-1 text-xs px-3 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600"
                      />
                      <button
                        onClick={async () => {
                          if (!bulkTag.trim()) {
                            alert("Please specify a tag string first.");
                            return;
                          }
                          setIsApplyingBulk(true);
                          try {
                            const res = await fetch("/api/candidates/bulk-tag", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ ids: selectedCandidateIds, tag: bulkTag.trim() })
                            });
                            if (res.ok) {
                              setBulkTag("");
                              setSelectedCandidateIds([]);
                              setIsBulkDrawerOpen(false);
                              success(`Successfully tagged selected profiles with "${bulkTag}".`, "Bulk Operation Succeeded");
                              if (onReloadCandidates) onReloadCandidates();
                            } else {
                              toastError("Failed to apply bulk tag operations.");
                            }
                          } catch (err) {
                            console.error(err);
                          } finally {
                            setIsApplyingBulk(false);
                          }
                        }}
                        disabled={isApplyingBulk}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all disabled:opacity-50 text-center"
                      >
                        Apply Tag
                      </button>
                    </div>
                  </div>

                  {/* Option 2: Assign to Job */}
                  <div className="space-y-3 p-4 border border-emerald-100 rounded-2xl bg-emerald-50/10">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-gray-900">Assign to Job Posting</span>
                    </div>
                    <p className="text-[11px] text-gray-500 leading-normal">
                      Attach these profiles as applicants to an active enterprise job description.
                    </p>
                    <div className="flex space-x-2">
                      <select
                        value={bulkJobId}
                        onChange={(e) => setBulkJobId(e.target.value)}
                        className="flex-1 text-xs px-2.5 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-600"
                      >
                        <option value="">-- Choose Job Description --</option>
                        {jobs.map(j => (
                          <option key={j.id} value={j.id}>{j.title} ({j.department})</option>
                        ))}
                      </select>
                      <button
                        onClick={async () => {
                          if (!bulkJobId) {
                            alert("Please select a target job posting.");
                            return;
                          }
                          setIsApplyingBulk(true);
                          try {
                            const res = await fetch("/api/candidates/bulk-assign", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ ids: selectedCandidateIds, jobId: bulkJobId })
                            });
                            if (res.ok) {
                              setBulkJobId("");
                              setSelectedCandidateIds([]);
                              setIsBulkDrawerOpen(false);
                              success(`Successfully assigned candidates to target job posting.`, "Bulk Operation Succeeded");
                              if (onReloadCandidates) onReloadCandidates();
                            } else {
                              toastError("Failed to perform bulk job assignment.");
                            }
                          } catch (err) {
                            console.error(err);
                          } finally {
                            setIsApplyingBulk(false);
                          }
                        }}
                        disabled={isApplyingBulk}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all disabled:opacity-50 text-center"
                      >
                        Assign
                      </button>
                    </div>
                  </div>

                  {/* Option 3: Bulk Delete */}
                  <div className="space-y-3 p-4 border border-rose-100 rounded-2xl bg-rose-50/10">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-gray-900">Remove Candidate Profiles</span>
                    </div>
                    <p className="text-[11px] text-rose-500 leading-normal">
                      Warning: This action completely removes the selected profiles from the Redrob system. It cannot be undone.
                    </p>
                    <button
                      onClick={async () => {
                        if (!confirm(`Are you absolutely sure you want to permanently delete these ${selectedCandidateIds.length} candidate profiles from Redrob?`)) return;
                        setIsApplyingBulk(true);
                        try {
                          const res = await fetch("/api/candidates/bulk-delete", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ ids: selectedCandidateIds })
                          });
                          if (res.ok) {
                            setSelectedCandidateIds([]);
                            setIsBulkDrawerOpen(false);
                            success(`Successfully removed candidate profiles.`, "Profiles Permanently Removed");
                            if (onReloadCandidates) onReloadCandidates();
                          } else {
                            toastError("Failed to execute bulk deletion.");
                          }
                        } catch (err) {
                          console.error(err);
                        } finally {
                          setIsApplyingBulk(false);
                        }
                      }}
                      disabled={isApplyingBulk}
                      className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all disabled:opacity-50 text-center uppercase tracking-wider font-mono shadow-md shadow-rose-600/10"
                    >
                      Certify and Execute Bulk Delete
                    </button>
                  </div>

                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* QUICK VIEW SLIDE-OVER PANEL */}
      <AnimatePresence>
        {quickViewCandidate && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickViewCandidate(null)}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 cursor-pointer"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col border-l border-app-border"
            >
              {/* Header */}
              <div className="p-5 border-b border-app-border flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 shrink-0">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-indigo-600 dark:text-indigo-400">
                    <Eye className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-app-text-primary">Candidate Quick View</h3>
                    <p className="text-[10px] text-app-text-secondary/80 font-mono">
                      ID: {quickViewCandidate.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickViewCandidate(null)}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-app-text-secondary transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Profile Card */}
                <div className="flex items-start space-x-4 pb-5 border-b border-app-border">
                  <div className="h-12 w-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg border border-indigo-200 shrink-0">
                    {quickViewCandidate.name.charAt(0)}
                  </div>
                  <div className="space-y-1 overflow-hidden">
                    <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                      {quickViewCandidate.name}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {quickViewCandidate.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-1.5 py-0.2 rounded font-mono uppercase">
                        {quickViewCandidate.domain}
                      </span>
                      <span className="text-[9px] bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-400 font-bold px-1.5 py-0.2 rounded font-mono">
                        {quickViewCandidate.profile.years_of_experience} Yrs Exp
                      </span>
                      {quickViewCandidate.hiddenGemScore >= 75 && (
                        <span className="text-[9px] bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 font-bold px-1.5 py-0.2 rounded flex items-center space-x-0.5">
                          <Sparkles className="h-2.5 w-2.5" />
                          <span>Hidden Gem</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Score Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-400 dark:text-slate-500 block text-[9px] uppercase font-mono font-bold">Recruitability</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400">{quickViewCandidate.recruitabilityIndex}%</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">Excellent</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-400 dark:text-slate-500 block text-[9px] uppercase font-mono font-bold">Resume Strength</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300">{quickViewCandidate.resumeStrength}%</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">Solid CV</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-400 dark:text-slate-500 block text-[9px] uppercase font-mono font-bold">Growth Potential</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">{quickViewCandidate.growthPotential}%</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">High Growth</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-400 dark:text-slate-500 block text-[9px] uppercase font-mono font-bold">Hidden Gem Score</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-mono font-bold text-purple-600 dark:text-purple-400">{quickViewCandidate.hiddenGemScore}%</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Exceptional</span>
                    </div>
                  </div>
                </div>

                {/* Candidate Summary / Bio */}
                <div className="space-y-2">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono">Summary & Highlights</h5>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-app-border">
                    {quickViewCandidate.bio || "No summary biography available for this candidate."}
                  </p>
                </div>

                {/* Skills Section */}
                <div className="space-y-2.5">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono">Core Skill Assessment</h5>
                  <div className="flex flex-wrap gap-1.5">
                    {quickViewCandidate.skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] font-medium bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-950/80 px-2.5 py-0.5 rounded-lg"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Contact and signals */}
                <div className="space-y-2">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 font-mono">Application Details</h5>
                  <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-app-border p-4 divide-y divide-gray-150/50 dark:divide-gray-800/40 text-xs">
                    <div className="flex justify-between py-2 text-slate-700 dark:text-slate-300">
                      <span className="text-slate-400 font-medium">Email</span>
                      <span className="font-bold">{quickViewCandidate.email}</span>
                    </div>
                    <div className="flex justify-between py-2 text-slate-700 dark:text-slate-300">
                      <span className="text-slate-400 font-medium">Preferred Mode</span>
                      <span className="font-bold capitalize">{quickViewCandidate.redrob_signals?.preferred_work_mode || "Hybrid"}</span>
                    </div>
                    <div className="flex justify-between py-2 text-slate-700 dark:text-slate-300">
                      <span className="text-slate-400 font-medium">Notice Period</span>
                      <span className="font-bold">{quickViewCandidate.redrob_signals?.notice_period_days || "30"} Days</span>
                    </div>
                    <div className="flex justify-between py-2 text-slate-700 dark:text-slate-300">
                      <span className="text-slate-400 font-medium">Willing to Relocate</span>
                      <span className="font-bold">{quickViewCandidate.redrob_signals?.willing_to_relocate ? "Yes" : "No"}</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Action Footer */}
              <div className="p-4 border-t border-app-border bg-slate-50 dark:bg-slate-900/60 flex items-center justify-end space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuickViewCandidate(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (quickViewCandidate) {
                      onSelectCandidate(quickViewCandidate);
                      setQuickViewCandidate(null);
                      setMobileView("details");
                    }
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all shadow-md shadow-indigo-600/10"
                >
                  View Full Profile
                </button>
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
