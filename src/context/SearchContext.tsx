import React, { createContext, useContext, useState, useEffect } from "react";
import { Candidate, JobDescription } from "../types";

export type SearchTypeFilter = "all" | "candidates" | "jobs" | "settings";

interface SearchContextType {
  query: string;
  setQuery: (q: string) => void;
  typeFilter: SearchTypeFilter;
  setTypeFilter: (t: SearchTypeFilter) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<SearchTypeFilter>("all");
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SearchContext.Provider
      value={{
        query,
        setQuery,
        typeFilter,
        setTypeFilter,
        isOpen,
        setIsOpen,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error("useSearch must be used within a SearchProvider");
  }
  return context;
};

// Unified Token Normalizer for Stemming and Synonyms
export const normalizeToken = (token: string): string => {
  let t = token.toLowerCase().trim();
  if (t.endsWith("ies")) {
    t = t.slice(0, -3) + "y";
  } else if (t.endsWith("s") && !t.endsWith("ss") && t.length > 3) {
    t = t.slice(0, -1);
  }
  return t;
};

// Centralized Filtering Hook supporting unified keywords and type-specific filters
export const useSearchFilters = () => {
  const { query, typeFilter } = useSearch();

  const getTokens = (searchStr: string) => {
    return searchStr.toLowerCase().split(/\s+/).filter((t) => t.length > 0);
  };

  const filterCandidates = (
    candidates: Candidate[],
    filters?: { domain?: string; minExp?: number; hideGemsOnly?: boolean }
  ): Candidate[] => {
    // If the global type filter is set to something else, we might restrict or not.
    // By default, if typeFilter is 'jobs' or 'settings' and we are strict, we don't return candidates,
    // but usually, views handle their own type filters.
    if (typeFilter !== "all" && typeFilter !== "candidates") {
      return [];
    }

    const searchTokens = getTokens(query);

    const filtered = candidates.filter((c) => {
      // 1. Extra specific filters
      if (filters) {
        if (filters.domain && filters.domain !== "All Domains" && c.domain !== filters.domain) {
          return false;
        }
        if (filters.minExp && c.profile.years_of_experience < filters.minExp) {
          return false;
        }
        if (filters.hideGemsOnly && c.hiddenGemScore < 75) {
          return false;
        }
      }

      // 2. Keyword/Search tokens matching
      if (searchTokens.length === 0) return true;

      return searchTokens.every((token) => {
        const normToken = normalizeToken(token);

        // Class synonym triggers
        if (["candidate", "talent", "roster", "cv", "resume", "applicant", "member"].includes(normToken)) {
          return true;
        }
        if (["salary", "salaries", "pay", "compensation", "lpa"].includes(normToken)) {
          return true;
        }

        const nameMatch = c.name.toLowerCase().includes(token) || c.name.toLowerCase().includes(normToken);
        const titleMatch = c.title.toLowerCase().includes(token) || c.title.toLowerCase().includes(normToken);
        const skillMatch = c.skills.some((s) => s.toLowerCase().includes(token) || s.toLowerCase().includes(normToken));
        const bioMatch = c.bio.toLowerCase().includes(token) || c.bio.toLowerCase().includes(normToken);
        const educationMatch = c.education.toLowerCase().includes(token) || c.education.toLowerCase().includes(normToken);
        const domainMatch = c.domain.toLowerCase().includes(token) || c.domain.toLowerCase().includes(normToken);

        return nameMatch || titleMatch || skillMatch || bioMatch || educationMatch || domainMatch;
      });
    });

    if (searchTokens.length === 0) return filtered;

    // Score for prioritization: exact name/title matches first
    const scored = filtered.map((c) => {
      let score = 0;
      const lowerName = c.name.toLowerCase();
      const lowerTitle = c.title.toLowerCase();
      const cleanQuery = query.toLowerCase().trim();

      // Exact full string match
      if (lowerName === cleanQuery) {
        score += 500;
      } else if (lowerTitle === cleanQuery) {
        score += 400;
      } else {
        // Exact token matches in name or title
        searchTokens.forEach((tok) => {
          const wordsName = lowerName.split(/\s+/);
          const wordsTitle = lowerTitle.split(/\s+/);
          if (wordsName.includes(tok)) {
            score += 100;
          }
          if (wordsTitle.includes(tok)) {
            score += 80;
          }
        });
        // Substring matches
        if (lowerName.includes(cleanQuery)) {
          score += 50;
        }
        if (lowerTitle.includes(cleanQuery)) {
          score += 40;
        }
      }
      return { c, score };
    });

    return scored.sort((a, b) => b.score - a.score).map((item) => item.c);
  };

  const filterJobs = (
    jobs: JobDescription[],
    filters?: { department?: string; level?: string }
  ): JobDescription[] => {
    if (typeFilter !== "all" && typeFilter !== "jobs") {
      return [];
    }

    const searchTokens = getTokens(query);

    const filtered = jobs.filter((j) => {
      // 1. Extra specific filters
      if (filters) {
        if (filters.department && filters.department !== "All Departments" && j.department !== filters.department) {
          return false;
        }
        if (filters.level && filters.level !== "All Levels" && j.level !== filters.level) {
          return false;
        }
      }

      // 2. Keyword/Search tokens matching
      if (searchTokens.length === 0) return true;

      return searchTokens.every((token) => {
        const normToken = normalizeToken(token);

        // Class synonym triggers
        if (["job", "posting", "career", "position", "opening", "vacancy"].includes(normToken)) {
          return true;
        }
        if (["salary", "salaries", "pay", "compensation", "lpa"].includes(normToken)) {
          return true;
        }

        const titleMatch = j.title.toLowerCase().includes(token) || j.title.toLowerCase().includes(normToken);
        const deptMatch = j.department.toLowerCase().includes(token) || j.department.toLowerCase().includes(normToken);
        const levelMatch = j.level.toLowerCase().includes(token) || j.level.toLowerCase().includes(normToken);
        const domainMatch = j.domain.toLowerCase().includes(token) || j.domain.toLowerCase().includes(normToken);
        const skillsMatch = j.skillsAndTech.some((s) => s.toLowerCase().includes(token) || s.toLowerCase().includes(normToken));
        const descMatch = j.description.toLowerCase().includes(token) || j.description.toLowerCase().includes(normToken);

        return titleMatch || deptMatch || levelMatch || domainMatch || skillsMatch || descMatch;
      });
    });

    if (searchTokens.length === 0) return filtered;

    // Score for prioritization: exact title matches first
    const scored = filtered.map((j) => {
      let score = 0;
      const lowerTitle = j.title.toLowerCase();
      const cleanQuery = query.toLowerCase().trim();

      // Exact full string match
      if (lowerTitle === cleanQuery) {
        score += 500;
      } else {
        // Exact token matches in title
        searchTokens.forEach((tok) => {
          const wordsTitle = lowerTitle.split(/\s+/);
          if (wordsTitle.includes(tok)) {
            score += 100;
          }
        });
        // Substring matches
        if (lowerTitle.includes(cleanQuery)) {
          score += 50;
        }
      }
      return { j, score };
    });

    return scored.sort((a, b) => b.score - a.score).map((item) => item.j);
  };

  const filterSettings = <T extends { id: string; title: string; desc: string; rights: string[] }>(
    roles: T[]
  ): T[] => {
    if (typeFilter !== "all" && typeFilter !== "settings") {
      return [];
    }

    const searchTokens = getTokens(query);
    if (searchTokens.length === 0) return roles;

    return roles.filter((rol) => {
      return searchTokens.every((token) => {
        const normToken = normalizeToken(token);

        // Synonym triggers
        if (["setting", "preference", "config", "control", "rbac", "role", "permission"].includes(normToken)) {
          return true;
        }

        const titleMatch = rol.title.toLowerCase().includes(token) || rol.title.toLowerCase().includes(normToken);
        const descMatch = rol.desc.toLowerCase().includes(token) || rol.desc.toLowerCase().includes(normToken);
        const rightsMatch = rol.rights.some((r) => r.toLowerCase().includes(token) || r.toLowerCase().includes(normToken));

        return titleMatch || descMatch || rightsMatch;
      });
    });
  };

  return {
    query,
    typeFilter,
    filterCandidates,
    filterJobs,
    filterSettings,
  };
};
