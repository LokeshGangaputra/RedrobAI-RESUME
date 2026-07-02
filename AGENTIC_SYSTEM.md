# REDROB AGENTIC RECRUITING SYSTEM: ARCHITECTURAL BLUEPRINT & ORCHESTRATION SPECIFICATION

This document outlines the complete architectural design, interaction patterns, memory structures, and tool definitions for an **Enterprise Agentic Recruiting System**. It is designed to work as a multi-agent state graph (similar to LangGraph or CrewAI) integrated with the Redrob Talent DNA platform.

---

## SECTION 1: AGENTIC GRAPH TOPOLOGY & COMMUNICATION PROTOCOL

The system runs as an asynchronous, state-sharing agentic graph. Communication between agents is mediated by an orchestrator using a centralized state channel. Rather than direct peer-to-peer messaging, agents publish state modifications to a **State Graph**, which triggers downstream agents based on state transitions.

```
                     +---------------------------------------+
                     |         COORDINATOR / COPILOT         |
                     |  - Receives human intent/request       |
                     |  - Manages graph initialization       |
                     +-------------------+-------------------+
                                         |
                                         v
                     +---------------------------------------+
                     |         CENTRAL STATE GRAPH           |
                     |  - Shared Memory / Blackboard         |
                     |  - Event-driven state updates         |
                     +---+-------+-------+-------+-------+---+
                         |       |       |       |       |
      +------------------+       |       |       |       +------------------+
      |                          |       |       |                          |
      v                          v       v       v                          v
+-----+----+   +-----+----+   +--+---+   +---+---+   +-----+----+   +-----+----+
|Candidate |   |    JD    |   |Ranker|   |Interv.|   |Retention |   |Knowledge |
|  Agent   |   |  Agent   |   |Agent |   | Agent |   |  Agent   |   |  Graph   |
+-----+----+   +-----+----+   +--+---+   +---+---+   +-----+----+   +-----+----+
      |              |           |           |             |              |
      +--------------+-----------+-----+-----+-------------+--------------+
                                       |
                                       v
                     +---------------------------------------+
                     |           ANALYTICS AGENT             |
                     |  - Aggregates and displays summaries   |
                     +---------------------------------------+
```

### 1.1 Centralized Graph State Schema (`GraphState`)

The graph state is modeled in TypeScript as follows:

```typescript
export interface GraphState {
  // Input parameters
  jobId: string;
  candidateIds: string[];
  rawQuery?: string;

  // Intermediate artifacts
  jobProfile?: JobDescriptionProfile;
  candidateProfiles: Record<string, CandidateProfile>;
  
  // Scoring & Evaluation outputs
  rankings: RankedResult[];
  interviews: Record<string, InterviewPlan>;
  retentionRisks: Record<string, RetentionAnalysis>;
  
  // Knowledge Graph nodes and connections
  graphNodes: KnowledgeNode[];
  graphLinks: KnowledgeLink[];

  // Logs & Auditing
  agentExecutionLogs: ExecutionLog[];
  errors: ExecutionError[];
}
```

---

## SECTION 2: INDIVIDUAL AGENT SPECIFICATIONS

Each agent has a specific role, input schema, tool access level, and LLM persona.

### 2.1 Candidate Agent (Profile Harvester)
*   **Role:** Analyzes raw candidate resumes, portfolios, and GitHub metadata.
*   **Prompt/Persona:** *"You are an elite Tech Sourcing Researcher. Your goal is to dissect unstructured resumes and candidate datasets to extract technical skills, career velocity metrics, project contributions, and educational tier credentials with zero data loss."*
*   **Tools:** `readCandidateRawData`, `extractGithubMetrics`, `parseEducationTier`.

### 2.2 JD Agent (Requirement Structurer)
*   **Role:** Analyzes raw job descriptions (JDs) to identify core requirements, nice-to-have skills, seniority levels, work arrangements, and target salary ranges.
*   **Prompt/Persona:** *"You are a Principal Technical Recruiting Partner. Translate raw job descriptions into structured taxonomic profiles, separating mandatory tech stacks from secondary frameworks."*
*   **Tools:** `parseJobDescription`, `getTaxonomicSynonyms`, `extractMarketSalaryBaseline`.

### 2.3 Ranking Agent (Blended Evaluator)
*   **Role:** Computes multi-dimensional matches between candidates and job descriptions using vector embeddings and structured candidate profiles.
*   **Prompt/Persona:** *"You are a Staff Talent Architect. Match candidate capabilities with job requirements using semantic vectors, career trajectories, and technical competencies. Ignore superficial keyword matching."*
*   **Tools:** `computeEmbeddings`, `calculateVectorSimilarity`, `evaluateBlendedScores`.

### 2.4 Interview Agent (Technical & Behavioral Evaluator)
*   **Role:** Generates tailored, role-specific interview guides, technical questions, coding tasks, and rubrics for candidates based on their profiles and identified skill gaps.
*   **Prompt/Persona:** *"You are a Senior Principal Interviewer and Technical Bar Raiser. Generate highly customized interview questions that target identified gaps in candidate profiles."*
*   **Tools:** `generateInterviewRubric`, `getCodingChallenges`, `simulateCandidateAnswers`.

### 2.5 Retention Agent (Risk & Stability Predictor)
*   **Role:** Predicts candidate stability, salary alignment, preferred work-mode friction, and potential attrition risks.
*   **Prompt/Persona:** *"You are a Strategic HR Executive and Behavioral Psychologist. Identify potential retention risks, salary mismatches, work-mode friction, and long-term retention indicators."*
*   **Tools:** `analyzeTenureConsistency`, `calculateSalaryFriction`, `predictAttritionProbability`.

### 2.6 Analytics Agent (Talent Pool Intelligence)
*   **Role:** Aggregates ranking data to provide talent pool statistics, diversity representation, salary band trends, and overall hiring viability metrics.
*   **Prompt/Persona:** *"You are a Principal Talent Acquisition Analyst. Compile and aggregate data from multiple candidate evaluations to generate executive dashboards and strategic hiring insights."*
*   **Tools:** `aggregateMetrics`, `calculateHiringVelocities`, `generateStrategicReports`.

### 2.7 Knowledge Graph Agent (Semantic Entity Mapper)
*   **Role:** Maps candidates, job descriptions, institutions, skill sets, and company experiences into a centralized semantic graph, identifying hidden relationships (e.g., shared alumni networks).
*   **Prompt/Persona:** *"You are a Principal Graph Database Engineer and Semantic Web Specialist. Map connections across candidates, companies, universities, and technical ecosystems."*
*   **Tools:** `extractGraphNodes`, `linkSemanticEntities`, `findCoocurrencePaths`.

### 2.8 Copilot Agent (Interaction Broker)
*   **Role:** Acts as the primary interface for user requests, dispatching commands to specific agents and summarizing results.
*   **Prompt/Persona:** *"You are the Lead Recruitment Agentic Copilot. Coordinate the multi-agent graph, interpret natural language commands, and format technical outputs for the hiring manager."*
*   **Tools:** `parseUserIntent`, `delegateToAgent`, `formatRecruiterDashboard`.

---

## SECTION 3: MULTI-AGENT STATE GRAPH ORCHESTRATION

The orchestration logic is implemented using an asynchronous state graph runner. This controls execution flows, runs tasks in parallel where possible, and handles conditional routing based on state updates.

```typescript
export class RecruitmentAgenticGraph {
  private state: GraphState;

  constructor(jobId: string, candidateIds: string[]) {
    this.state = {
      jobId,
      candidateIds,
      candidateProfiles: {},
      rankings: [],
      interviews: {},
      retentionRisks: {},
      graphNodes: [],
      graphLinks: [],
      agentExecutionLogs: [],
      errors: []
    };
  }

  // Orchestrator State Runner
  public async runGraph(): Promise<GraphState> {
    try {
      this.logExecution("Orchestrator", "Initializing agentic recruiting run.");

      // Step 1: Parallel extraction of Job Description and Candidates
      await Promise.all([
        this.executeJDAgent(),
        this.executeCandidateAgentPool()
      ]);

      // Step 2: Ranking matching phase
      await this.executeRankingAgent();

      // Step 3: Run downstream evaluation agents in parallel
      await Promise.all([
        this.executeInterviewAgent(),
        this.executeRetentionAgent(),
        this.executeKnowledgeGraphAgent()
      ]);

      // Step 4: Compile insights and analytics reports
      await this.executeAnalyticsAgent();

      this.logExecution("Orchestrator", "Multi-agent execution graph completed successfully.");
    } catch (error: any) {
      this.handleCriticalFailure(error);
    }
    return this.state;
  }

  private async executeCandidateAgentPool() {
    this.logExecution("CandidateAgent", `Harvesting profiles for ${this.state.candidateIds.length} candidates.`);
    // Iterates candidateIds and runs extraction...
  }

  private async executeJDAgent() {
    this.logExecution("JDAgent", `Parsing structural requirements for Job: ${this.state.jobId}`);
    // Extract job profile...
  }

  private async executeRankingAgent() {
    this.logExecution("RankingAgent", "Evaluating candidates using the redesigned multidimensional formula.");
    // Rank candidates using both dense vector matching and technical taxonomic overlap...
  }

  private async executeInterviewAgent() {
    this.logExecution("InterviewAgent", "Generating interview rubrics targeting candidate skill gaps.");
  }

  private async executeRetentionAgent() {
    this.logExecution("RetentionAgent", "Calculating salary and work-mode friction indexes.");
  }

  private async executeKnowledgeGraphAgent() {
    this.logExecution("KnowledgeGraphAgent", "Mapping talent semantic relationships.");
  }

  private async executeAnalyticsAgent() {
    this.logExecution("AnalyticsAgent", "Compiling strategic executive summaries.");
  }

  private logExecution(agentName: string, message: string) {
    this.state.agentExecutionLogs.push({
      timestamp: new Date().toISOString(),
      agentName,
      message
    });
    console.log(`[${agentName}] ${message}`);
  }

  private handleCriticalFailure(error: any) {
    console.error("[Graph Critical Error]", error);
    this.state.errors.push({
      timestamp: new Date().toISOString(),
      message: error.message || String(error),
      fatal: true
    });
  }
}
```

---

## SECTION 4: AGENT MEMORY AND PERSISTENCE

To maintain context during long-running recruitment processes, the system uses a tiered memory architecture.

```
       +-----------------------------------------------------+
       |                  EPHEMERAL MEMORY                   |
       |  - Local execution state within the current request  |
       +--------------------------+--------------------------+
                                  |
                                  v
       +-----------------------------------------------------+
       |                 PERSISTENT MEMORY                   |
       |  - Redis Cluster                                    |
       |  - Key-value state stores for historical context    |
       +--------------------------+--------------------------+
                                  |
                                  v
       +-----------------------------------------------------+
       |                  SEMANTIC MEMORY                    |
       |  - Vector Database (Vector search in PGVector/Redis)|
       |  - Stores past interview answers & profiles         |
       +-----------------------------------------------------+
```

*   **Ephemeral Memory:** Stored in the execution thread as the `GraphState` object. This is passed between agents during a single graph run.
*   **Persistent Memory:** Managed via an external Redis database to persist agent states across user sessions. This allows recruiters to resume ongoing evaluations or query previous candidate lists.
*   **Semantic Memory:** A vector-based memory layer that indexes historical candidate performance, past interview feedback, and job matching historical scores. This allows agents to draw insights from previous evaluation cycles.

---

## SECTION 5: FAILURE RECOVERY & SELF-HEALING MECHANISMS

To ensure production-grade reliability, the multi-agent graph implements a layered exception handling and self-healing framework.

```
           [Agent Execution Fails (e.g. Gemini Rate Limit)]
                                  |
                                  v
           +---------------------------------------------+
           |       Exponential Backoff & Retry           |
           +----------------------+----------------------+
                                  | (If failure persists)
                                  v
           +---------------------------------------------+
           |       Degraded Fallback Activation          |
           |       - Switch to lightweight TF-IDF        |
           |       - Switch to local BERT embeddings     |
           +----------------------+----------------------+
                                  | (If critical failure)
                                  v
           +---------------------------------------------+
           |       State Partition Isolation             |
           |       - Isolate failing candidate profile   |
           |       - Continue processing other candidates|
           +---------------------------------------------+
```

1.  **Exponential Backoff & Retry:** If an agent call fails due to a network or API rate-limiting error, the orchestrator schedules retries using exponential backoff with jitter.
2.  **Degraded Fallback Modes:** If an external LLM dependency is unavailable, the system switches to offline fallback modes. For example, the Ranking Agent falls back to local BERT or TF-IDF models, while the Interview Agent generates rubrics from cached template libraries.
3.  **State Partition Isolation:** If an error occurs while processing a specific candidate, the graph isolates that candidate's state partition. The orchestrator logs the failure, marks the candidate as "Skipped - Check Logs", and continues processing the rest of the candidate pool without failing the entire run.
