import { GoogleGenAI } from "@google/genai";
import { Candidate, JobDescription } from "../types.js";
import { cosineSimilarity, tfidfVector } from "./cosineSimilarity.js";
import { 
  behavioralScore, 
  practicalFitScore, 
  generateReasoning, 
  calculateAdvancedRecruitingMetrics 
} from "./behavioralScorer.js";
import { buildCandidateText, buildJobText, getEmbedding, saveEmbeddingCache } from "./embedder.js";

export interface RankedCandidate {
  candidate_id: string;
  rank: number;
  score: number;           // 4 decimal places, 0-1
  reasoning: string;       // ≤200 chars
  semantic_score: number;  // for debugging/display
  behavioral_score: number;
  practical_score: number;
  candidate: Candidate;    // full candidate object for UI display
}

export async function rankCandidates(
  job: JobDescription,
  candidates: Candidate[],
  embeddingCache: Record<string, number[]>,
  ai: GoogleGenAI | null,
  topN: number = 100
): Promise<RankedCandidate[]> {
  const jobText = buildJobText(job);
  
  // Build a rich corpus of all candidate profiles + job description text for TF-IDF fallback
  const corpus = candidates.map(c => buildCandidateText(c)).concat([jobText]);

  let jobEmbedding: number[];
  let useFallback = false;

  if (ai) {
    try {
      jobEmbedding = await getEmbedding(jobText, ai);
    } catch (err: any) {
      console.warn("Failed to get job embedding from Gemini, falling back to TF-IDF:", err?.message || err);
      useFallback = true;
      jobEmbedding = tfidfVector(jobText, corpus);
    }
  } else {
    useFallback = true;
    jobEmbedding = tfidfVector(jobText, corpus);
  }

  const results: RankedCandidate[] = [];
  let cacheUpdated = false;

  for (const candidate of candidates) {
    let candidateEmbedding = embeddingCache[candidate.candidate_id];
    
    if (useFallback) {
      const candText = buildCandidateText(candidate);
      candidateEmbedding = tfidfVector(candText, corpus);
    } else if (!candidateEmbedding) {
      if (ai) {
        try {
          const candText = buildCandidateText(candidate);
          candidateEmbedding = await getEmbedding(candText, ai);
          embeddingCache[candidate.candidate_id] = candidateEmbedding;
          cacheUpdated = true;
        } catch (err: any) {
          console.warn(`Failed to embed candidate ${candidate.candidate_id} via Gemini, falling back to TF-IDF:`, err?.message || err);
          const candText = buildCandidateText(candidate);
          candidateEmbedding = tfidfVector(candText, corpus);
        }
      } else {
        const candText = buildCandidateText(candidate);
        candidateEmbedding = tfidfVector(candText, corpus);
      }
    }

    // 1. Calculate traditional raw vector similarity
    const vectorSimilarity = cosineSimilarity(jobEmbedding, candidateEmbedding);

    // 2. Compute advanced recruiter metrics using candidate deep profiles
    const advancedMetrics = calculateAdvancedRecruitingMetrics(candidate, job);

    // 3. Blend semantic vector understanding with recruiter metrics
    // Combine raw text embedding match with tech taxonomic alignment
    const combinedSemanticTech = (vectorSimilarity * 0.4) + (advancedMetrics.techScore * 0.6);

    // Combine behavioral and career velocity metrics
    const combinedBehavioral = (behavioralScore(candidate.redrob_signals) * 0.3) + (advancedMetrics.velocityScore * 0.7);

    // Combine practical fit and predicted retention
    const signalsWithLoc = {
      ...candidate.redrob_signals,
      location: candidate.profile?.location
    };
    const combinedPractical = (practicalFitScore(signalsWithLoc, job) * 0.3) + (advancedMetrics.retentionScore * 0.7);

    // Calculate final blended matching score
    const finalScore = (combinedSemanticTech * 0.45) + (combinedBehavioral * 0.30) + (combinedPractical * 0.25);

    // Generate highly polished, structured, 200-char recruiter reasoning
    const reasoning = generateReasoning(candidate, job, vectorSimilarity);

    results.push({
      candidate_id: candidate.candidate_id,
      rank: 0, // Assigned after sorting
      score: parseFloat(Math.min(1.0, Math.max(0.0, finalScore)).toFixed(4)),
      reasoning,
      semantic_score: parseFloat(Math.min(1.0, Math.max(0.0, combinedSemanticTech)).toFixed(4)),
      behavioral_score: parseFloat(Math.min(1.0, Math.max(0.0, combinedBehavioral)).toFixed(4)),
      practical_score: parseFloat(Math.min(1.0, Math.max(0.0, combinedPractical)).toFixed(4)),
      candidate: {
        ...candidate,
        // Enforce computation properties
        recruitabilityIndex: Math.round(combinedBehavioral * 100),
        hiddenGemScore: Math.round(advancedMetrics.hiddenGemScore * 100)
      }
    });
  }

  // Save cache if we computed any new embeddings
  if (cacheUpdated && !useFallback) {
    saveEmbeddingCache(embeddingCache);
  }

  // Sort by final_score descending, tie-break by lower candidate_id first
  results.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.candidate_id.localeCompare(b.candidate_id);
  });

  // Assign ranks
  results.forEach((r, idx) => {
    r.rank = idx + 1;
  });

  // Return top topN results
  return results.slice(0, topN);
}
