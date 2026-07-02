import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Header } from "./components/Header.tsx";
import { Navigation } from "./components/Navigation.tsx";
import { DashboardView } from "./components/DashboardView.tsx";
import { CandidatesView } from "./components/CandidatesView.tsx";
import { HiddenGemsView } from "./components/HiddenGemsView.tsx";
import { BoardroomView } from "./components/BoardroomView.tsx";
import { SimulatorView } from "./components/SimulatorView.tsx";
import { JobsView } from "./components/JobsView.tsx";
import { KnowledgeGraphView } from "./components/KnowledgeGraphView.tsx";
import { CopilotView } from "./components/CopilotView.tsx";
import { ResumeChecker } from "./components/ResumeChecker.tsx";

// Enterprise Upgrade Additions
import { AuthPortal } from "./components/enterprise/AuthPortal.tsx";
import { SettingsDashboard } from "./components/enterprise/SettingsDashboard.tsx";
import { AdminPortalView } from "./components/enterprise/AdminPortalView.tsx";
import { OrgManagementView } from "./components/enterprise/OrgManagementView.tsx";
import { AdvancedAnalyticsView } from "./components/enterprise/AdvancedAnalyticsView.tsx";
import { RankView } from "./components/RankView.tsx";
import { ModelLabView } from "./components/ModelLabView.tsx";

import { Candidate, JobDescription } from "./types.ts";
import { useThemeAndDensity } from "./context/ThemeAndDensityContext.tsx";
import { useNotification } from "./context/NotificationContext.tsx";
import { WifiOff, RefreshCw } from "lucide-react";

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("Dashboard");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const { theme, resolvedTheme, density, spacing, fontSize } = useThemeAndDensity();
  const { success, error, info } = useNotification();
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  // Interactive Session State
  const [currentUser, setCurrentUser] = useState<{
    name: string;
    email: string;
    role: string;
    organization: string;
  }>({
    name: "Gopal Rao",
    email: "gopal@redrob.io",
    role: "Super Admin",
    organization: "Redrob Labs"
  });

  // Interlink states
  const [currentCandidateId, setCurrentCandidateId] = useState<string>("");
  const [currentJobId, setCurrentJobId] = useState<string>("");

  const reloadCandidates = React.useCallback(() => {
    fetch("/api/candidates")
      .then((res) => {
        if (!res.ok) throw new Error("candidates error");
        return res.json();
      })
      .then((data) => {
        setCandidates(data);
        localStorage.setItem("cached_candidates", JSON.stringify(data));
        if (data.length > 0) {
          setSelectedCandidate(prev => {
            const exists = data.some((c: Candidate) => c.id === prev?.id);
            if (exists) return prev;
            setCurrentCandidateId(data[0].id);
            return data[0];
          });
        } else {
          setSelectedCandidate(null);
          setCurrentCandidateId("");
        }
      })
      .catch((err) => {
        console.error("Error reloading candidates:", err);
        // Fallback to cache
        const cached = localStorage.getItem("cached_candidates");
        if (cached) {
          try {
            const data = JSON.parse(cached);
            setCandidates(data);
            if (data.length > 0) {
              setSelectedCandidate(prev => {
                const exists = data.some((c: Candidate) => c.id === prev?.id);
                if (exists) return prev;
                setCurrentCandidateId(data[0].id);
                return data[0];
              });
            } else {
              setSelectedCandidate(null);
              setCurrentCandidateId("");
            }
          } catch (e) {
            console.error("Error parsing cached candidates:", e);
          }
        }
      });
  }, []);

  const reloadJobs = React.useCallback(() => {
    fetch("/api/jobs")
      .then((res) => {
        if (!res.ok) throw new Error("jobs error");
        return res.json();
      })
      .then((data) => {
        setJobs(data);
        localStorage.setItem("cached_jobs", JSON.stringify(data));
        if (data.length > 0) {
          setCurrentJobId((prev) => {
            const exists = data.some((j: JobDescription) => j.id === prev);
            return exists ? prev : data[0].id;
          });
        }
      })
      .catch((err) => {
        console.error("Error fetching jobs:", err);
        // Fallback to cache
        const cached = localStorage.getItem("cached_jobs");
        if (cached) {
          try {
            const data = JSON.parse(cached);
            setJobs(data);
            if (data.length > 0) {
              setCurrentJobId((prev) => {
                const exists = data.some((j: JobDescription) => j.id === prev);
                return exists ? prev : data[0].id;
              });
            }
          } catch (e) {
            console.error("Error parsing cached jobs:", e);
          }
        }
      });
  }, []);

  // Offline syncing functionality
  const syncOfflineData = React.useCallback(async () => {
    const queue = localStorage.getItem("offline_jobs_queue");
    if (!queue) return;

    try {
      const offlineJobs = JSON.parse(queue);
      if (offlineJobs.length === 0) return;

      console.log("Synchronizing offline jobs...", offlineJobs);
      let syncSuccessCount = 0;

      for (const job of offlineJobs) {
        try {
          const res = await fetch("/api/jobs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(job),
          });
          if (res.ok) {
            syncSuccessCount++;
          }
        } catch (err) {
          console.error("Failed to sync job back to server:", job, err);
        }
      }

      // Clear sync queue if we tried to upload
      localStorage.removeItem("offline_jobs_queue");
      if (syncSuccessCount > 0) {
        success(`Successfully synchronized ${syncSuccessCount} local offline job postings back to the server!`, "Offline Sync Complete");
        reloadJobs();
      }
    } catch (e) {
      console.error("Error processing offline queue:", e);
    }
  }, [success, reloadJobs]);

  useEffect(() => {
    // 1. Fetch Candidates
    reloadCandidates();

    // 2. Fetch Job Postings
    reloadJobs();
  }, [reloadCandidates, reloadJobs]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      info("Your internet connection was restored. Syncing local database...", "Connection Back Online", 3500);
      syncOfflineData();
      reloadCandidates();
      reloadJobs();
    };
    
    const handleOffline = () => {
      setIsOffline(true);
      error("Your network is offline. Switched to secure on-device offline cache.", "Connection Interrupted", 4000);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [info, error, reloadCandidates, reloadJobs, syncOfflineData]);

  useEffect(() => {
    const es = new EventSource("/api/updates");
    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === "job_created") {
          setJobs((prev) => {
            if (prev.some(j => j.id === payload.data.id)) return prev;
            info(`New job posting '${payload.data.title}' has been added in real-time.`, "Live Notification", 4500);
            return [...prev, payload.data];
          });
        } else if (payload.type === "tenant_switched") {
          setCurrentUser((prev) => {
            if (prev.organization === payload.data) return prev;
            info(`Switched active workspace to: ${payload.data}`, "Organization Changed", 3500);
            return { ...prev, organization: payload.data };
          });
        } else if (["candidates_bulk_deleted", "candidates_bulk_tagged", "candidates_bulk_assigned"].includes(payload.type)) {
          reloadCandidates();
        }
      } catch (err) {
        console.error("Error handling SSE update in App.tsx:", err);
      }
    };
    return () => {
      es.close();
    };
  }, [info, reloadCandidates]);

  const handleCreateJob = async (newJobData: any) => {
    if (!navigator.onLine) {
      const localOfflineJob: JobDescription = {
        id: `OFFLINE_JOB_${Date.now()}`,
        title: newJobData.title,
        department: newJobData.department || "Engineering",
        location: newJobData.location || "Remote",
        level: newJobData.level || "Mid",
        seniority: newJobData.seniority || "Mid-level",
        domain: newJobData.domain || "General Technology",
        description: newJobData.description,
        requirements: newJobData.requirements || [],
        skillsAndTech: newJobData.skillsAndTech || [],
        isOfflineCreated: true,
      };

      setJobs((prev) => {
        const updated = [...prev, localOfflineJob];
        localStorage.setItem("cached_jobs", JSON.stringify(updated));
        return updated;
      });

      const existingQueue = localStorage.getItem("offline_jobs_queue");
      const queue = existingQueue ? JSON.parse(existingQueue) : [];
      queue.push(newJobData);
      localStorage.setItem("offline_jobs_queue", JSON.stringify(queue));

      info(`You are offline. Job '${newJobData.title}' was created locally and will be synchronized when connection is restored.`, "Offline Saving Mode", 5000);
      return;
    }

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newJobData),
      });
      if (res.ok) {
        const payload = await res.json();
        setJobs((prev) => {
          const updated = [...prev, payload];
          localStorage.setItem("cached_jobs", JSON.stringify(updated));
          return updated;
        });
        success(`Job '${payload.title}' was successfully created and advertised.`, "Job Created Successfully");
      } else {
        error("Could not create the job posting. Please check parameters.", "Job Creation Failed");
      }
    } catch (err) {
      console.error("Error creating job posting:", err);
      
      const localOfflineJob: JobDescription = {
        id: `OFFLINE_JOB_${Date.now()}`,
        title: newJobData.title,
        department: newJobData.department || "Engineering",
        location: newJobData.location || "Remote",
        level: newJobData.level || "Mid",
        seniority: newJobData.seniority || "Mid-level",
        domain: newJobData.domain || "General Technology",
        description: newJobData.description,
        requirements: newJobData.requirements || [],
        skillsAndTech: newJobData.skillsAndTech || [],
        isOfflineCreated: true,
      };

      setJobs((prev) => {
        const updated = [...prev, localOfflineJob];
        localStorage.setItem("cached_jobs", JSON.stringify(updated));
        return updated;
      });

      const existingQueue = localStorage.getItem("offline_jobs_queue");
      const queue = existingQueue ? JSON.parse(existingQueue) : [];
      queue.push(newJobData);
      localStorage.setItem("offline_jobs_queue", JSON.stringify(queue));

      info(`Network error. Job '${newJobData.title}' was saved locally and queued for automatic sync when online.`, "Saved Locally", 5000);
    }
  };

  const handleRunSimulation = (candidateId: string, jobId: string) => {
    setCurrentCandidateId(candidateId);
    setCurrentJobId(jobId);
    setActiveTab("Simulator");
  };

  const handleStartBoardroomDebate = (candidateId: string, jobId: string) => {
    setCurrentCandidateId(candidateId);
    setCurrentJobId(jobId);
    setActiveTab("Boardroom");
  };

  const handleLogout = () => {
    setCurrentUser({
      name: "Gopal Rao",
      email: "gopal@redrob.io",
      role: "Super Admin",
      organization: "Redrob Labs"
    });
    setActiveTab("Dashboard");
  };



  return (
    <div className="min-h-screen bg-app-bg text-foreground flex flex-col lg:flex-row font-sans transition-all duration-250">
      <Navigation 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userRole={currentUser.role}
        onLogout={handleLogout}
        candidates={candidates}
        jobs={jobs}
        onSelectCandidate={(c) => {
          setSelectedCandidate(c);
          setCurrentCandidateId(c.id);
        }}
      />
      
      {/* Right Column Workspace */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <Header activeTab={activeTab} currentUser={currentUser} />
        
        {/* Dynamic Canvas Area */}
        <main className={`flex-1 overflow-y-auto bg-app-bg/50 transition-all duration-250 ${
          activeTab === "Candidates" ? "p-3 md:p-4 lg:p-5" : "p-4 lg:p-10"
        }`}>
          <div className="mx-auto max-w-[1600px] w-full">
            {isOffline && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-4 rounded-3xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center space-x-3 text-left">
                  <div className="p-2 bg-amber-100 rounded-xl text-amber-700 animate-pulse shrink-0">
                    <WifiOff className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-bold text-sm block text-amber-950">Internet Connection Interrupted</span>
                    <span className="text-xs text-amber-700 font-medium block mt-0.5">Loaded candidates and job listings from secure browser-side cache. Job creations will sync automatically when online.</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    reloadCandidates();
                    reloadJobs();
                  }}
                  className="flex items-center space-x-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shrink-0 shadow-sm cursor-pointer select-none"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>RECONNECT</span>
                </button>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="space-y-6"
              >
                {activeTab === "Dashboard" && (
                  <DashboardView 
                    candidates={candidates} 
                    onSelectCandidate={(c) => {
                      setSelectedCandidate(c);
                      setCurrentCandidateId(c.id);
                    }}
                    onNavigateToTab={setActiveTab}
                  />
                )}

                {activeTab === "Candidates" && (
                  <CandidatesView
                    candidates={candidates}
                    selectedCandidate={selectedCandidate}
                    onSelectCandidate={(c) => {
                      setSelectedCandidate(c);
                      setCurrentCandidateId(c.id);
                    }}
                    onRunSimulation={handleRunSimulation}
                    onStartBoardroomDebate={handleStartBoardroomDebate}
                    jobs={jobs}
                    onNavigateToTab={setActiveTab}
                    onReloadCandidates={reloadCandidates}
                  />
                )}

                {activeTab === "HiddenGems" && (
                  <HiddenGemsView
                    candidates={candidates}
                    onSelectCandidate={(c) => {
                      setSelectedCandidate(c);
                      setCurrentCandidateId(c.id);
                    }}
                    onNavigateToTab={setActiveTab}
                  />
                )}

                {activeTab === "Boardroom" && (
                  <BoardroomView
                    candidates={candidates}
                    jobs={jobs}
                    currentCandidateId={currentCandidateId}
                    currentJobId={currentJobId}
                  />
                )}

                {activeTab === "Simulator" && (
                  <SimulatorView
                    candidates={candidates}
                    jobs={jobs}
                    currentCandidateId={currentCandidateId}
                    currentJobId={currentJobId}
                  />
                )}

                {activeTab === "Jobs" && (
                  <JobsView jobs={jobs} onCreateJob={handleCreateJob} />
                )}

                {activeTab === "ResumeChecker" && (
                  <ResumeChecker 
                    jobs={jobs} 
                    onCandidateAdded={(newCand) => setCandidates(prev => [newCand, ...prev])} 
                  />
                )}

                {activeTab === "KnowledgeGraph" && (
                  <KnowledgeGraphView />
                )}

                {activeTab === "Copilot" && (
                  <CopilotView userRole={currentUser.role} />
                )}

                {/* UPGRADE SAAS TABS */}
                {activeTab === "Settings" && (
                  <SettingsDashboard userRole={currentUser.role} />
                )}

                {activeTab === "Organization" && (
                  <OrgManagementView 
                    currentOrg={currentUser.organization}
                    userRole={currentUser.role}
                    onOrganizationSwitched={(nextOrg) => {
                      setCurrentUser(prev => ({ ...prev, organization: nextOrg }));
                      
                      // Post log to system audits
                      fetch("/api/audit-logs", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          user: `${currentUser.name} (${currentUser.role})`,
                          category: "Talent",
                          action: `Switched active corporate organization workspace to "${nextOrg}"`
                        })
                      }).catch(err => console.error("Error logging workspace switch:", err));
                    }}
                  />
                )}

                {activeTab === "AdminPortal" && (
                  <AdminPortalView candidatesCount={candidates.length} />
                )}

                {activeTab === "ModelLab" && (
                  <ModelLabView userRole={currentUser?.role} />
                )}

                {activeTab === "Analytics" && (
                  <AdvancedAnalyticsView candidates={candidates} />
                )}

                {activeTab === "Rank" && (
                  <RankView 
                    candidates={candidates} 
                    jobs={jobs} 
                    onSelectCandidate={(c) => {
                      setSelectedCandidate(c);
                      setCurrentCandidateId(c.id);
                    }}
                    onNavigateToTab={setActiveTab}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};
