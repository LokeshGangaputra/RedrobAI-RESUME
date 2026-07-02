import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import { Candidate, JobDescription } from "../types.js";

export function buildCandidateText(candidate: Candidate): string {
  const headline = candidate.profile?.headline || "";
  const summary = candidate.profile?.summary || "";
  
  const careerList = candidate.career_history || [];
  const careerText = careerList.map(r => {
    const title = r.title || "";
    const company = r.company || "";
    const industry = r.industry || "";
    const size = r.company_size || "";
    const desc = r.description || "";
    return `${title} at ${company} (${industry}, ${size}): ${desc}`;
  }).join('. ');

  const skillsList = candidate.skills_raw || [];
  const skillsText = skillsList.map(s => {
    const name = s.name || "";
    const proficiency = s.proficiency || "";
    const endorsements = s.endorsements || 0;
    const duration = s.duration_months || 0;
    return `${name} (${proficiency}, ${endorsements} endorsements, ${duration} months)`;
  }).join(', ');

  const certsList = candidate.certifications || [];
  const certsText = certsList.map(c => {
    const name = c.name || "";
    const issuer = c.issuer || "";
    return `${name} by ${issuer}`;
  }).join(', ');

  return `${headline}. ${summary}. Career: ${careerText}. Skills: ${skillsText}. Certifications: ${certsText}.`;
}

export function buildJobText(job: JobDescription): string {
  const title = job.title || "";
  const department = job.department || "";
  const level = job.level || "";
  const description = job.description || "";
  const requirements = job.requirements || [];
  const skillsAndTech = job.skillsAndTech || [];

  return `${title} in ${department} (${level} level). ${description}. Requirements: ${requirements.join('. ')}. Required skills: ${skillsAndTech.join(', ')}.`;
}

export async function getEmbedding(text: string, ai: GoogleGenAI): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-2-preview",
    contents: text,
  });

  const res = response as any;
  if (!res || !res.embedding || !res.embedding.values) {
    throw new Error("Invalid response structure from Gemini embedContent API");
  }

  return res.embedding.values;
}

export const CACHE_PATH = "./embeddings_cache.json";

export function loadEmbeddingCache(): Record<string, number[]> {
  try {
    if (fs.existsSync(CACHE_PATH)) {
      const data = fs.readFileSync(CACHE_PATH, "utf8");
      return JSON.parse(data);
    }
  } catch (err: any) {
    console.warn("Failed to load embeddings cache from file, starting fresh:", err?.message || err);
  }
  return {};
}

export function saveEmbeddingCache(cache: Record<string, number[]>): void {
  try {
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache), "utf8");
  } catch (err) {
    console.error("Failed to save embeddings cache to file:", err);
  }
}
