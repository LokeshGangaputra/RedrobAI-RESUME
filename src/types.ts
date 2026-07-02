export interface CareerDNA {
  technicalIntelligence: number;
  learningVelocity: number;
  leadershipPotential: number;
  executionAbility: number;
  adaptability: number;
  innovationPotential: number;
  communicationCapability: number;
  ownershipIndex: number;
  businessThinking: number;
  problemSolvingAbility: number;
}

export interface CandidateExperience {
  role: string;
  company: string;
  duration: string;
  description: string;
}

export interface CandidateProject {
  title: string;
  description: string;
  technologies: string[];
}

export interface FutureSuccessPrediction {
  sixMonthScore: number;
  oneYearScore: number;
  threeYearScore: number;
  promotionProbability: number;
  retentionProbability: number;
  leadershipGrowth: number;
  businessImpact: number;
}

export interface ExpectedSalaryRange {
  min: number;
  max: number;
}

export interface RedrobSignals {
  profile_completeness_score: number;
  signup_date: string;
  last_active_date: string;
  open_to_work_flag: boolean;
  profile_views_received_30d: number;
  applications_submitted_30d: number;
  recruiter_response_rate: number;
  avg_response_time_hours: number;
  skill_assessment_scores: { [skill: string]: number };
  connection_count: number;
  endorsements_received: number;
  notice_period_days: number;
  expected_salary_range_inr_lpa: ExpectedSalaryRange;
  preferred_work_mode: "remote" | "hybrid" | "onsite" | "flexible";
  willing_to_relocate: boolean;
  github_activity_score: number;
  search_appearance_30d: number;
  saved_by_recruiters_30d: number;
  interview_completion_rate: number;
  offer_acceptance_rate: number;
  verified_email: boolean;
  verified_phone: boolean;
  linkedin_connected: boolean;
}

export interface Candidate {
  id: string; // Matches candidate_id
  name: string; // Matches profile.anonymized_name
  email: string;
  title: string; // Matches profile.current_title or headline
  avatar?: string;
  bio: string; // Matches profile.summary
  resumeStrength: number; // 0 - 100
  growthPotential: number; // 0 - 100
  currentRank: number;
  potentialRank: number;
  growthExplanation: string;
  skills: string[]; // List of naming strings
  education: string; // Primary Institution
  experience: CandidateExperience[];
  projects: CandidateProject[];
  achievements: string[];
  careerDNA: CareerDNA;
  futureSuccess: FutureSuccessPrediction;
  domain: string;

  // Exact dataset entities mapping
  candidate_id: string;
  profile: {
    anonymized_name: string;
    headline: string;
    summary: string;
    location: string;
    country: string;
    years_of_experience: number;
    current_title: string;
    current_company: string;
    current_company_size: "1-10" | "11-50" | "51-200" | "201-500" | "501-1000" | "1001-5000" | "5001-10000" | "10001+";
    current_industry: string;
  };
  career_history: Array<{
    company: string;
    title: string;
    start_date: string;
    end_date: string | null;
    duration_months: number;
    is_current: boolean;
    industry: string;
    company_size: "1-10" | "11-50" | "51-200" | "201-500" | "501-1000" | "1001-5000" | "5001-10000" | "10001+";
    description: string;
  }>;
  education_raw: Array<{
    institution: string;
    degree: string;
    field_of_study: string;
    start_year: number;
    end_year: number;
    grade: string | null;
    tier: "tier_1" | "tier_2" | "tier_3" | "tier_4" | "unknown";
  }>;
  skills_raw: Array<{
    name: string;
    proficiency: "beginner" | "intermediate" | "advanced" | "expert";
    endorsements: number;
    duration_months: number;
  }>;
  certifications: Array<{
    name: string;
    issuer: string;
    year: number;
  }>;
  languages: Array<{
    language: string;
    proficiency: "basic" | "conversational" | "professional" | "native";
  }>;
  redrob_signals: RedrobSignals;

  // Dynamically computed scores
  recruitabilityIndex: number; // Proprietary formula
  hiddenGemScore: number; // Hidden Gem Detector
  tags?: string[];
  assignedJobs?: string[];
  status?: "Applied" | "Interviewing" | "Offer Extended" | "Shortlisted" | "Rejected";
}

export interface JobDescription {
  id: string;
  title: string;
  department: string;
  location: string;
  level: string;
  seniority: string;
  domain: string;
  description: string;
  requirements: string[];
  skillsAndTech: string[];
  aiSummary?: string;
  isOfflineCreated?: boolean;
}

export interface AgentStatement {
  agentName: string; // "Chief Technology Officer (CTO)", "Head of Human Resources (HR)", "CEO / Managing Director", "Engineering Manager (EM)"
  role: string;
  avatar: string;
  sentiment: 'positive' | 'skeptical' | 'neutral' | 'mixed';
  statement: string;
}

export interface BoardroomDebate {
  candidateId: string;
  jobId: string;
  consensusScore: number; // 0-100
  disagreements: string;
  agentOpinions: AgentStatement[];
}

export interface SimulationResult {
  candidateId: string;
  jobId: string;
  businessValue: number; // 0-100
  productivity: number; // 0-100
  retention: number; // 0-100
  innovation: number; // 0-100
  promotionTimelineMonths: number;
  quarterlyTimeline: Array<{
    quarter: string;
    businessValue: number;
    productivity: number;
    retention: number;
  }>;
  aiSimulationNarrative: string;
}

export interface CopilotMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
