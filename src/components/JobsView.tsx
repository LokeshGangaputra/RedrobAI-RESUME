import React, { useState } from "react";
import { FileText, Plus, CheckCircle, Search, Filter } from "lucide-react";
import { JobDescription } from "../types";
import { useSearch, useSearchFilters } from "../context/SearchContext";

interface JobsViewProps {
  jobs: JobDescription[];
  onCreateJob: (newJob: any) => void;
}

const JobSkeletonCard = () => (
  <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 animate-pulse shadow-sm space-y-4">
    <div className="flex justify-between">
      <div className="h-3.5 bg-gray-100 rounded w-1/4"></div>
      <div className="h-3.5 bg-gray-100 rounded w-1/4"></div>
    </div>
    <div className="h-5 bg-gray-200 rounded w-2/3"></div>
    <div className="h-3 bg-gray-100 rounded w-full"></div>
    <div className="h-3 bg-gray-100 rounded w-5/6"></div>
    <div className="flex gap-2 pt-2">
      <div className="h-4.5 bg-gray-100 rounded w-12"></div>
      <div className="h-4.5 bg-gray-100 rounded w-12"></div>
      <div className="h-4.5 bg-gray-100 rounded w-12"></div>
    </div>
  </div>
);

export const JobsView: React.FC<JobsViewProps> = ({ jobs, onCreateJob }) => {
  const { query, setQuery } = useSearch();
  const { filterJobs } = useSearchFilters();

  const [selectedDept, setSelectedDept] = useState("All Departments");
  const [selectedLevel, setSelectedLevel] = useState("All Levels");

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [seniority, setSeniority] = useState("");
  const [description, setDescription] = useState("");
  const [techInput, setTechInput] = useState("");
  const [reqInput, setReqInput] = useState("");

  const uniqueDepts = ["All Departments", ...Array.from(new Set(jobs.map(j => j.department).filter(Boolean)))];
  const uniqueLevels = ["All Levels", ...Array.from(new Set(jobs.map(j => j.level).filter(Boolean)))];

  const filteredJobs = filterJobs(jobs, { department: selectedDept, level: selectedLevel });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;
    
    const requirements = reqInput.split("\n").filter(r => r.trim());
    const skillsAndTech = techInput.split(",").map(t => t.trim()).filter(r => r);

    onCreateJob({
      title,
      department: department || "Engineering",
      location: location || "Remote",
      level: seniority || "Mid-Level",
      seniority,
      description,
      requirements,
      skillsAndTech
    });

    // Reset
    setTitle("");
    setDepartment("");
    setLocation("");
    setSeniority("");
    setDescription("");
    setTechInput("");
    setReqInput("");
    setShowForm(false);
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
      
      {/* Intro info bar */}
      <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1 bg-indigo-50 px-2 py-0.5 rounded text-indigo-700 text-[10px] uppercase tracking-wider font-mono font-bold">
              <FileText className="h-3 w-3" />
              <span>Roles</span>
            </div>
            <h3 className="font-sans text-lg font-bold text-gray-950">
              Company Job Postings
            </h3>
            <p className="text-xs text-gray-500">
              Manage open positions and skill requirements.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center space-x-1 border border-indigo-600 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/10 shrink-0 cursor-pointer select-none"
          >
            <Plus className="h-4 w-4" />
            <span>Create Job</span>
          </button>
        </div>

        {/* Dynamic Add Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="border-t border-gray-100 pt-6 space-y-4 animate-slide-in">
            <h4 className="text-xs font-bold font-sans tracking-wider text-gray-400 uppercase">Job Details</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono font-bold text-gray-400">Job Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Backend Engineer"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono font-bold text-gray-400">Department</label>
                <input
                  type="text"
                  placeholder="e.g. Platform Engineering"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono font-bold text-gray-400">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Bengaluru / Hybrid"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono font-bold text-gray-400">Seniority</label>
                <input
                  type="text"
                  placeholder="e.g. Senior / L5"
                  value={seniority}
                  onChange={(e) => setSeniority(e.target.value)}
                  className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-[10px] uppercase font-mono font-bold text-gray-400">Description</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Describe context of the position..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-[10px] uppercase font-mono font-bold text-gray-400">Matching Technologies (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. NLP, SQL, Python, GCP"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-[10px] uppercase font-mono font-bold text-gray-400">Core Requirements (One per line)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. 5+ years of Python Experience"
                  value={reqInput}
                  onChange={(e) => setReqInput(e.target.value)}
                  className="w-full text-xs p-3 border border-gray-200 bg-white text-gray-700 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-black border border-transparent hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer shadow-indigo-600/10"
              >
                Create Job
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search jobs by title, department, skills..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 bg-white text-gray-900"
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto text-xs">
          <div className="flex items-center space-x-1.5 border border-gray-200 rounded-xl px-2.5 bg-white w-full md:w-auto">
            <Filter className="h-3.5 w-3.5 text-gray-400" />
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="p-1.5 focus:outline-none text-[11px] bg-transparent text-gray-850 font-medium"
            >
              {uniqueDepts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-1.5 border border-gray-200 rounded-xl px-2.5 bg-white w-full md:w-auto">
            <Filter className="h-3.5 w-3.5 text-gray-400" />
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="p-1.5 focus:outline-none text-[11px] bg-transparent text-gray-850 font-medium"
            >
              {uniqueLevels.map(l => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* List layout of JDs */}
      {filteredJobs.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gray-200 rounded-3xl bg-white text-gray-500 text-xs">
          No job postings found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => (
            <div key={job.id} className="rounded-3xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5">
                    <span className="font-mono text-[9px] font-bold text-gray-450 bg-slate-50 border border-slate-100 px-2.5 py-0.5 rounded">
                      {job.id}
                    </span>
                    {job.isOfflineCreated && (
                      <span className="text-[9px] font-mono font-bold bg-amber-50 border border-amber-200 text-amber-700 px-1.5 py-0.5 rounded animate-pulse">
                        Offline Saved
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] font-mono uppercase bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded">
                    {job.location}
                  </span>
                </div>

                <div>
                  <h4 className="font-sans text-base font-bold text-gray-950">
                    {job.title}
                  </h4>
                  <p className="text-xs text-gray-500 truncate mt-0.5 font-medium">
                    {job.department} | {job.level}
                  </p>
                </div>

                <p className="text-xs text-gray-600 leading-normal text-justify">
                  {job.description}
                </p>

                {/* Requirements */}
                {job.requirements.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-mono font-bold text-gray-400">Position requirements:</span>
                    <ul className="space-y-1.5 text-xs text-slate-700 list-none pl-0">
                      {job.requirements.slice(0, 3).map((r, idx) => (
                        <li key={idx} className="flex items-start space-x-1.5">
                          <CheckCircle className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tag overlaps */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {job.skillsAndTech.map(s => (
                    <span key={s} className="text-[9px] font-bold bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
