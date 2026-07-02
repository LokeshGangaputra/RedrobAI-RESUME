# REDROB TALENT DNA: RECRUITMENT KNOWLEDGE GRAPH SPECIFICATION

**Author:** Principal Knowledge Graph Architect & Staff AI Engineer  
**Date:** June 2026  
**Target Platform:** Enterprise Semantic Talent Intelligence (Redrob Knowledge Graph)  
**Security Classification:** Restricted / Enterprise Internal  

---

## SECTION 1: SYSTEM ARCHITECTURE & TOPOLOGY

The **Redrob Recruitment Knowledge Graph (R-KG)** is designed to transform isolated candidate resumes and flat applicant profiles into a highly connected, semantic entity-relationship network. 

By modeling candidates, skills, roles, companies, projects, industries, and credentials as typed nodes and edges, the R-KG enables recruiters to look past keyword matching to uncover deep talent patterns, career trajectory insights, and transferable skill networks.

```
                  +-----------------------------------------------------+
                  |              KNOWLEDGE GRAPH NODE SCHEMAS            |
                  +--------------------------+--------------------------+
                                             |
     +-----------------+                     v                     +-----------------+
     |    Candidate    | <=======================================> |     Company     |
     |  (Name, Exp)    |               worked_at                   |  (Scale, Domain)|
     +--------+--------+                                           +--------+--------+
              |                                                             |
              | used_skill                                                  | operating_in
              v                                                             v
     +-----------------+                                           +-----------------+
     |      Skill      | <=======================================> |    Industry     |
     | (Name, Category)|               belongs_to                  |     (Sector)    |
     +--------+--------+                                           +-----------------+
              ^
              | used_in
              v
     +-----------------+               managed                     +-----------------+
     |     Project     | <=======================================> |      Role       |
     | (Budget, Impact)|               under_role                  | (Title, Level)  |
     +-----------------+                                           +-----------------+
```

### 1.1 Technical Stack & Graph Engine Layer
To support high-concurrency real-time querying, visual rendering, and offline batch analysis, the graph is structured around a dual-engine architecture:
1.  **Online Transactional Processing (OLTP):** Hosted on **Neo4j Enterprise** or **AWS Neptune** utilizing the **W3C Resource Description Framework (RDF)** and **Cypher Query Language**.
2.  **In-Memory UI Subgraph Engine:** Rendered dynamically on the frontend client using a force-directed layout driven by **D3.js** (configured in `/src/components/KnowledgeGraphView.tsx`), fetching semantic JSON structures from `/api/knowledge-graph`.

---

## SECTION 2: GRAPH ENTITY SCHEMA DEFINITION

### 2.1 Node Schemas (Vertices)

| Node Label | Key Properties | Data Types | Semantic Meaning |
|---|---|---|---|
| **Candidate** | `id`, `name`, `years_of_experience`, `location`, `retention_index` | `String`, `String`, `Float`, `String`, `Float` | The unique human profile evaluated by the recruitment pipeline. |
| **Skill** | `id`, `name`, `category` (e.g., frontend, backend, ML, DevOps) | `String`, `String`, `String` | Core technical competencies, libraries, tools, or frameworks. |
| **Role** | `id`, `title`, `seniority` (e.g., junior, senior, lead, principal, head) | `String`, `String`, `String` | Formal professional job titles held or requested. |
| **Industry** | `id`, `name` (e.g., Fintech, SaaS, E-commerce, Web3) | `String`, `String` | Broader market sectors where corporate nodes operate. |
| **Project** | `id`, `name`, `budget_usd`, `impact_metric` | `String`, `String`, `Float`, `String` | Key high-value engineering or organizational initiatives executed by candidates. |
| **Company** | `id`, `name`, `tier` (e.g., FAANG, Tier-1 Startup, Enterprise) | `String`, `String`, `String` | Employers, clients, and institutions where candidates have worked. |
| **Certification** | `id`, `name`, `issuer` (e.g., AWS, CNCF, Google) | `String`, `String`, `String` | Standardized, verified credentials validating skills. |

---

### 2.2 Edge Schemas (Relationships)

Edges represent directional semantic connections between nodes. Each relationship is typed and contains metadata to support rich pathfinding queries.

```
  worked_at
  =============================================================================
  - Source:      Candidate
  - Target:      Company
  - Properties:  `role_title` (String), `tenure_months` (Int), `is_current` (Boolean)
  - Purpose:     Tracks professional experience and employment tenure.

  used_skill
  =============================================================================
  - Source:      Candidate
  - Target:      Skill
  - Properties:  `years_of_use` (Float), `last_used_year` (Int), `proficiency` (Float)
  - Purpose:     Maps core technical competencies and hands-on tool usage.

  managed
  =============================================================================
  - Source:      Candidate
  - Target:      Project | Candidate
  - Properties:  `team_size` (Int), `project_budget` (Float), `success_rating` (Float)
  - Purpose:     Identifies leadership, ownership, and management scope.

  promoted
  =============================================================================
  - Source:      Candidate
  - Target:      Role
  - Properties:  `from_title` (String), `to_title` (String), `date` (ISO Date)
  - Purpose:     Captures fast career growth and internal promotion signals.

  trained
  =============================================================================
  - Source:      Candidate
  - Target:      Skill | Certification
  - Properties:  `date_completed` (ISO Date), `score` (Float)
  - Purpose:     Measures continuous learning velocity and professional development.
```

---

## SECTION 3: CYPHER DETECTION QUERIES & PATTERN MATCHING

By querying paths and relationship structures within the Neo4j engine, recruiters can identify high-value talent signals that traditional search methods overlook.

### 3.1 Leadership & Ownership Detection
*   **Target Pattern:** Find candidates who have been promoted to leadership positions, managed high-impact projects, or supervised teams at top-tier companies.

```cypher
// Match candidates who managed projects and were promoted within prestigious companies
MATCH (c:Candidate)-[w:worked_at]->(co:Company {tier: "FAANG"})
MATCH (c)-[p:promoted]->(r:Role)
WHERE r.seniority IN ["lead", "principal", "head", "director", "manager"]
MATCH (c)-[m:managed]->(proj:Project)
WHERE proj.budget_usd >= 100000
RETURN c.name AS LeaderName, co.name AS Employer, r.title AS PromotedTo, proj.name AS ProjectManaged
ORDER BY proj.budget_usd DESC
LIMIT 50;
```

---

### 3.2 Hidden Gems Identification
*   **Target Pattern:** Detect high-potential candidates with relatively low nominal years of experience (under 4 years) who demonstrate exceptional skill density, rapid promotions, or active contributions to prestigious open-source projects.

```cypher
// Identify candidates under 4 years of experience with high skill density and rapid promotions
MATCH (c:Candidate)
WHERE c.years_of_experience < 4.0
MATCH (c)-[u:used_skill]->(s:Skill)
WITH c, count(s) AS SkillDensity
WHERE SkillDensity >= 6
MATCH (c)-[p:promoted]->(r:Role)
RETURN c.name AS CandidateName, c.years_of_experience AS YearsExp, SkillDensity, r.title AS PromotionTarget
ORDER BY SkillDensity DESC;
```

---

### 3.3 Future Potential & Learning Velocity
*   **Target Pattern:** Highlight candidates who consistently acquire new skills, complete industry certifications, or participate in mentoring and peer training.

```cypher
// Match candidates with rapid skill and certification acquisition rates
MATCH (c:Candidate)-[t:trained]->(s:Skill)
WHERE t.date_completed >= datetime("2025-01-01")
WITH c, count(s) AS SkillsAcquired
MATCH (c)-[cert:trained]->(cr:Certification)
RETURN c.name AS CandidateName, SkillsAcquired, count(cr) AS CertificationsCompleted
ORDER BY SkillsAcquired + count(cr) DESC
LIMIT 20;
```

---

### 3.4 Transferable Skills & Skill Adjacency Mapping
*   **Target Pattern:** Identify candidates who possess adjacent skill sets to help fill specialized roles when exact-match candidates are scarce (e.g., mapping C++ and Systems Engineering skills to a Go/Rust development role).

```cypher
// Map adjacent skills based on common project co-occurrence
MATCH (target:Skill {name: "Go"})<-[:used_skill]-(:Candidate)-[:used_skill]->(adjacent:Skill)
WHERE adjacent.name <> "Go"
WITH adjacent, count(*) AS CoOccurrenceWeight
ORDER BY CoOccurrenceWeight DESC
LIMIT 5
RETURN adjacent.name AS SuggestedTransferableSkill, CoOccurrenceWeight;
```

---

### 3.5 Career Acceleration & Promotion Signals
*   **Target Pattern:** Track promotion frequency relative to overall career duration as a metric for performance and progression.

```cypher
// Identify candidates with a high frequency of internal promotions
MATCH (c:Candidate)-[p:promoted]->(r:Role)
WITH c, count(p) AS PromotionCount
WHERE c.years_of_experience > 0
RETURN c.name AS CandidateName, c.years_of_experience AS CareerLength, PromotionCount, 
       (PromotionCount / c.years_of_experience) AS PromotionVelocityIndex
ORDER BY PromotionVelocityIndex DESC
LIMIT 30;
```

---

## SECTION 4: KNOWLEDGE GRAPH PROCESSING & ANALYTICS PIPELINE

To keep the Knowledge Graph updated and accurate as candidates update their resumes, we use a real-time extraction and entity resolution pipeline:

```
  [Candidate Resume or Job Description Upload]
                     |
                     v
  +----------------------------------------------+
  |  1. NER Extraction & Resolution (RedrobGPT)  |
  |     - Named Entity Recognition extracts      |
  |       skills, roles, and company entities.   |
  +------------------+---------------------------+
                     |
                     v
  +----------------------------------------------+
  |  2. Canonical Entity Standardization         |
  |     - Resolves "ReactJS", "React.js" and     |
  |       "React" to a single canonical node.    |
  +------------------+---------------------------+
                     |
                     v
  +----------------------------------------------+
  |  3. Graph Insertion & Edge Weighting          |
  |     - Computes semantic distance metrics     |
  |       and inserts typed nodes and edges.     |
  +----------------------------------------------+
```

1.  **Named Entity Recognition (NER):** RedrobGPT parses unstructured candidate profiles to extract named entities (skills, roles, companies, projects, universities, certifications).
2.  **Entity Resolution & Deduplication:** Resolves variations in naming conventions (e.g., standardizing "ReactJS", "React.js", and "React Native" to a single canonical `Skill` node) to prevent graph fragmentation.
3.  **Dynamic Graph Construction:** Writes verified nodes and relationships into Neo4j and recalculates edge weights based on tenure, skill proficiency, and project budgets.

---

## SECTION 5: IMPLEMENTATION & ROLLOUT ROADMAP

Our plan to deploy the Recruitment Knowledge Graph follows a structured timeline:

```
  Phase 1: Subgraph Visualization & Schema (Completed)
  =============================================================================
  - Deployed standard entity nodes and edge structures.
  - Implemented the force-directed dynamic visualization layout using D3.js.
  - Connected the `/api/knowledge-graph` endpoint to serve interactive subgraphs.
  - Verified system integrity and compiled successfully.

  Phase 2: Neo4j Server Provisioning (Weeks 1 - 2)
  =============================================================================
  - Provision and configure a managed Neo4j AuraDB instance.
  - Implement a secure repository layer in the backend to manage Cypher queries.
  - Configure database connection pooling with health checks.

  Phase 3: Batch Data Migration & ETL (Weeks 3 - 4)
  =============================================================================
  - Export existing candidate profiles and job descriptions.
  - Run entity resolution to clean and standardize historical records.
  - Run bulk import scripts to populate the Neo4j database.

  Phase 4: Real-time Event Sync (Week 5)
  =============================================================================
  - Deploy write-through database triggers in the backend.
  - Set up automated graph updates whenever candidate or job records change.
  - Enable advanced graph queries for talent pool search and dashboard visualizations.
```

This system equips recruiters with a highly visual, semantic map of their talent pool, enabling them to discover hidden connections and high-potential candidates that standard search tools overlook.
