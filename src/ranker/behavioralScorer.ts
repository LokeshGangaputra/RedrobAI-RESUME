import { RedrobSignals, JobDescription, Candidate } from "../types.js";

/**
 * Character-Letter-Digit Tokenizer to extract clean terms and ignore punctuation.
 * Crucial for preserving alphanumeric terms like "Node.js", "C++", "C#", "React-Native".
 */
export function letterTokenizer(text: string): Set<string> {
  const tokens = new Set<string>();
  const raw = text.toLowerCase().replace(/[^a-z0-9+#.\-]/g, " ");
  const parts = raw.split(/\s+/);
  for (const part of parts) {
    const trimmed = part.trim().replace(/^[.\-]+|[.\-]+$/g, "");
    if (trimmed.length > 0) {
      tokens.add(trimmed);
    }
  }
  return tokens;
}

/**
 * Traditional behavioral scoring proxy, now augmented with recruiter intelligence.
 */
export function behavioralScore(signals: RedrobSignals): number {
  const openToWorkVal = signals.open_to_work_flag ? 1.0 : 0.0;
  const responseRateVal = signals.recruiter_response_rate !== undefined ? signals.recruiter_response_rate : 0.5;
  const avgResponseTime = signals.avg_response_time_hours !== undefined ? signals.avg_response_time_hours : 120;
  const responsivenessVal = Math.max(0, Math.min(1, 1 - avgResponseTime / 168));
  const interviewCompletionVal = signals.interview_completion_rate !== undefined ? signals.interview_completion_rate : 0.7;

  let githubVal = 0.3;
  if (signals.github_activity_score !== undefined && signals.github_activity_score !== null) {
    if (signals.github_activity_score === -1) {
      githubVal = 0.3;
    } else {
      githubVal = Math.max(0, Math.min(1, signals.github_activity_score / 10));
    }
  }

  const noticeDays = signals.notice_period_days !== undefined ? signals.notice_period_days : 30;
  let noticeFactor = 0.25;
  if (noticeDays <= 30) noticeFactor = 1.0;
  else if (noticeDays <= 60) noticeFactor = 0.7;
  else if (noticeDays <= 90) noticeFactor = 0.5;

  return (
    openToWorkVal * 0.15 +
    responseRateVal * 0.20 +
    responsivenessVal * 0.15 +
    interviewCompletionVal * 0.20 +
    githubVal * 0.15 +
    noticeFactor * 0.15
  );
}

/**
 * Traditional practical fit score proxy.
 */
export function practicalFitScore(signals: RedrobSignals, job: JobDescription): number {
  let salaryFit = 1.0;
  const budget = (job as any).budget || (job as any).budgetLpa || (job as any).maxSalaryLpa;
  if (budget && signals.expected_salary_range_inr_lpa) {
    const expected = (signals.expected_salary_range_inr_lpa.min + signals.expected_salary_range_inr_lpa.max) / 2;
    const gap = Math.max(0, expected - budget);
    salaryFit = Math.max(0, Math.min(1, 1 - gap / budget));
  }

  let workModeFit = 0.5;
  const candMode = signals.preferred_work_mode;
  const jobMode = (job as any).workMode || (job as any).preferred_work_mode || 
                  (job.location && job.location.toLowerCase().includes("remote") ? "remote" : "onsite");
  if (candMode === "flexible" || candMode === jobMode) {
    workModeFit = 1.0;
  } else if (candMode === "hybrid" && jobMode === "onsite") {
    workModeFit = 0.8;
  }

  let locationFit = 0.5;
  if (signals.willing_to_relocate) {
    locationFit = 1.0;
  } else {
    const candLoc = (signals as any).location || "";
    const jobLoc = job.location || "";
    if (candLoc && jobLoc) {
      const cL = candLoc.toLowerCase();
      const jL = jobLoc.toLowerCase();
      if (cL.includes(jL) || jL.includes(cL)) {
        locationFit = 1.0;
      }
    }
  }

  return salaryFit * 0.40 + workModeFit * 0.35 + locationFit * 0.25;
}

/**
 * Comprehensive Recruiter Talent Evaluation Engine
 */
export function calculateAdvancedRecruitingMetrics(candidate: Candidate, job: JobDescription) {
  const signals = candidate.redrob_signals;
  const preferredMode = signals?.preferred_work_mode || "flexible";
  const willingRelocate = signals?.willing_to_relocate ?? true;

  // 1. Job-Aware Tech Match (using Letter Tokenizer & Taxonomic Overlaps)
  const jobSkills = (job.skillsAndTech || []).map(s => s.toLowerCase());
  const candSkills = (candidate.skills || []).map(s => s.toLowerCase());
  const candSkillsRaw = (candidate.skills_raw || []).map(s => s.name.toLowerCase());
  const allCandSkills = Array.from(new Set([...candSkills, ...candSkillsRaw]));

  // Tokenize job description & requirements
  const jobDescText = `${job.title} ${job.description} ${job.requirements.join(" ")}`;
  const jobTokens = letterTokenizer(jobDescText);
  const candText = `${candidate.title} ${candidate.bio} ${(candidate.skills || []).join(" ")}`;
  const candTokens = letterTokenizer(candText);

  let skillsMatchedCount = 0;
  const matchedTokens: string[] = [];

  for (const skill of jobSkills) {
    const skillTokens = letterTokenizer(skill);
    let matchedAll = true;
    for (const t of skillTokens) {
      if (!candTokens.has(t) && !allCandSkills.some(cs => cs.includes(t))) {
        matchedAll = false;
        break;
      }
    }
    if (matchedAll) {
      skillsMatchedCount++;
      matchedTokens.push(skill);
    }
  }

  const techAlignmentScore = jobSkills.length > 0 ? Math.min(1.0, skillsMatchedCount / jobSkills.length) : 0.8;

  // 2. Career Velocity and Promotion Heuristics (Recruiter POV)
  const yrsExp = candidate.profile?.years_of_experience || 0;
  let promoCount = 0;
  let jobHopCount = 0;
  let avgTenureMonths = 36; // Default healthy baseline

  if (candidate.career_history && candidate.career_history.length > 0) {
    jobHopCount = candidate.career_history.length;
    let totalMonths = 0;
    candidate.career_history.forEach(hist => {
      totalMonths += hist.duration_months || 12;
      const tLower = hist.title.toLowerCase();
      // Heuristic: promotion detected if titles change up hierarchically in the same firm or adjacent ones
      if (
        tLower.includes("senior") || 
        tLower.includes("lead") || 
        tLower.includes("principal") || 
        tLower.includes("head") || 
        tLower.includes("manager") ||
        tLower.includes("director")
      ) {
        promoCount++;
      }
    });
    avgTenureMonths = totalMonths / candidate.career_history.length;
  }

  // Learning Velocity, Adaptability index from DNA
  const dna = candidate.careerDNA || {
    learningVelocity: 75,
    technicalIntelligence: 75,
    leadershipPotential: 50,
    executionAbility: 70,
    adaptability: 65,
    ownershipIndex: 60
  };

  const growthVelocityScore = Math.max(0.3, Math.min(1.0, 
    (dna.learningVelocity / 100) * 0.4 + 
    (promoCount > 0 ? 1.0 : 0.5) * 0.3 + 
    (yrsExp < 8 && promoCount >= 2 ? 1.0 : 0.7) * 0.3
  ));

  // 3. Leadership potential analysis (dynamic seniority weights)
  const jobTitleLower = job.title.toLowerCase();
  const isSeniorJob = 
    jobTitleLower.includes("senior") || 
    jobTitleLower.includes("lead") || 
    jobTitleLower.includes("manager") || 
    jobTitleLower.includes("director") || 
    jobTitleLower.includes("architect") ||
    jobTitleLower.includes("head") ||
    (job.seniority && ["senior", "lead", "director"].includes(job.seniority.toLowerCase()));

  const leadershipScore = Math.max(0.2, Math.min(1.0,
    (dna.leadershipPotential / 100) * 0.5 +
    (dna.ownershipIndex / 100) * 0.3 +
    (promoCount >= 2 ? 1.0 : 0.6) * 0.2
  ));

  // 4. Retention & Work Mode Risk Heuristics
  const b = (job as any).budget || (job as any).budgetLpa || (job as any).maxSalaryLpa || 25;
  const expectedSal = signals?.expected_salary_range_inr_lpa ? 
    (signals.expected_salary_range_inr_lpa.min + signals.expected_salary_range_inr_lpa.max) / 2 : 20;

  const salaryGap = expectedSal > b ? (expectedSal - b) / b : 0;
  const salaryRisk = Math.min(1.0, salaryGap * 2);

  const jobWorkMode = (job as any).workMode || "onsite";
  let modeFriction = 0.0;
  if (preferredMode !== "flexible" && preferredMode !== jobWorkMode) {
    if (preferredMode === "remote" && jobWorkMode === "onsite") modeFriction = 0.8;
    else if (preferredMode === "remote" && jobWorkMode === "hybrid") modeFriction = 0.4;
    else modeFriction = 0.3;
  }

  const locationFriction = (!willingRelocate && job.location && candidate.profile?.location && 
    !candidate.profile.location.toLowerCase().includes(job.location.toLowerCase())) ? 0.6 : 0.0;

  const totalRetentionRisk = Math.min(1.0, salaryRisk * 0.4 + modeFriction * 0.4 + locationFriction * 0.2);
  const predictedRetentionScore = Math.max(0.1, 1.0 - totalRetentionRisk);

  // 5. Hidden Gem Multi-factor Detection Index
  // Flag candidates who are highly capable (High Skill, High Github, High DNA) but low nominal experience, or Tier 1 graduates with high growth potential
  const githubScore = signals?.github_activity_score !== undefined ? signals.github_activity_score : 5;
  const topEduTier = candidate.education_raw?.some(e => e.tier === "tier_1") ? 1.0 : 0.0;
  
  const skillDensity = Math.min(1.0, (allCandSkills.length * 4) / Math.max(1, yrsExp));
  const hiddenGemIndex = Math.max(0.1, Math.min(1.0,
    (githubScore / 10) * 0.3 +
    (topEduTier) * 0.2 +
    (skillDensity) * 0.3 +
    (growthVelocityScore) * 0.2
  ));

  // Dynamic weights based on job seniority
  let wSkills = 0.45;
  let wVelocity = 0.15;
  let wLeadership = 0.10;
  let wRetention = 0.15;
  let wHiddenGem = 0.15;

  if (isSeniorJob) {
    wSkills = 0.30;
    wVelocity = 0.20;
    wLeadership = 0.25; // Boost leadership weight for senior candidates
    wRetention = 0.15;
    wHiddenGem = 0.10;
  }

  const finalMatchScore = 
    techAlignmentScore * wSkills +
    growthVelocityScore * wVelocity +
    leadershipScore * wLeadership +
    predictedRetentionScore * wRetention +
    hiddenGemIndex * wHiddenGem;

  // 6. Recruiter Risk Score & Hiring Confidence
  const riskScore = totalRetentionRisk;
  
  const signalCompleteness = signals?.profile_completeness_score ? (signals.profile_completeness_score / 100) : 0.8;
  const verifiedProfile = (signals?.verified_email && signals?.verified_phone) ? 1.0 : 0.7;
  const hiringConfidence = Math.max(0.3, Math.min(1.0, 
    finalMatchScore * 0.5 + 
    signalCompleteness * 0.3 + 
    verifiedProfile * 0.2
  ));

  // Determine Recommendation and Interview Recommendation text
  let recommendation = "Hold / Screen";
  if (finalMatchScore >= 0.82) {
    recommendation = "Strong Buy";
  } else if (finalMatchScore >= 0.70) {
    recommendation = "Buy";
  } else if (finalMatchScore < 0.50) {
    recommendation = "Skip";
  }

  return {
    matchScore: parseFloat(finalMatchScore.toFixed(4)),
    hiringConfidence: parseFloat(hiringConfidence.toFixed(4)),
    riskScore: parseFloat(riskScore.toFixed(4)),
    recommendation,
    techScore: techAlignmentScore,
    velocityScore: growthVelocityScore,
    retentionScore: predictedRetentionScore,
    leadershipScore,
    hiddenGemScore: hiddenGemIndex,
    matchedTokens
  };
}

/**
 * Generate a concise, 200-character, structured, objective recruiter-summary of the candidate.
 */
export function generateReasoning(candidate: Candidate, job: JobDescription, semanticScore: number): string {
  const metrics = calculateAdvancedRecruitingMetrics(candidate, job);
  const yrs = candidate.profile?.years_of_experience || 0;
  const title = (candidate.profile?.current_title || candidate.title || "Specialist").replace(/,/g, ";");
  
  const recommendation = metrics.recommendation;
  const confidence = (metrics.hiringConfidence * 100).toFixed(0);
  const risk = (metrics.riskScore * 100).toFixed(0);

  // Focus on actual technical skills matching the target role
  const matchSummary = metrics.matchedTokens.slice(0, 2).join("+") || "adjacent matching skills";

  let reasoning = `${title} (${yrs}y exp); Match: ${(metrics.matchScore * 100).toFixed(0)}%; Tech: ${matchSummary}; Confidence: ${confidence}%; Risk: ${risk}%; Rec: ${recommendation}.`;

  if (reasoning.length > 200) {
    reasoning = reasoning.substring(0, 197) + "...";
  }

  return reasoning.replace(/,/g, ";");
}
