# Redrob Talent DNA - Enterprise SaaS Platform

Redrob Talent DNA is an elite, world-class Enterprise SaaS platform built for **Talent DNA Analytics and Agentic Recruiting Simulation**. Incorporating fine-grained Role-Based Access Control (RBAC), multi-agent debate simulation boards, dynamic career visualizers, security log auditing, and comprehensive system settings, this platform delivers an unrivaled recruitment workflow with Stripe-level visual polish and high-density performance.

---

## 🚀 Key Modules & Capabilities

### 1. Unified Search Command Center (⌘K)
*   **Centralized Search Hook**: Built on top of a highly optimized `SearchProvider` context that orchestrates global search states and filters across candidates, vacancies, and platform configs.
*   **Category Badge Differentiation**: Enhances result scanability by attaching high-contrast, visually structured category badges (e.g., `Candidate`, `Job`, `Setting`) to search matches in the command center.
*   **Exact Keyword Priority Matching**: Features an intelligent token-stemming and normalization algorithm. It scores and prioritizes exact keyword matches in candidate names and job titles, lifting them to the very top of search dropdowns.

### 2. Docked Hover Navigation Sidebar
*   **Collapsible Drawer Dock**: Features a compact, responsive docked navigation list.
*   **Pop-Out Tooltips**: When the navigation is collapsed, hovering the mouse cursor over any icon smoothly pops out a beautifully styled tooltip displaying the name of the tab (`Talent Roster`, `Boardroom`, `Simulator`, etc.).
*   **Frictionless Direct Routing**: Clicking any icon or tooltip label immediately redirects the user to the corresponding sub-screen with beautiful transitions.

### 3. Agentic Graph Simulation & Multi-Agent Debate (`AGENTIC_SYSTEM.md`)
*   **Multi-Agent Topology**: Coordinates distinct agent personas (Candidate Profile Harvester, JD Structurer, Blended Ranker, Technical Bar Raiser, Behavioral Evaluator, and Retention Risk Predictor).
*   **State Graph Execution**: Modeled as an asynchronous state graph that executes analysis in parallel, logs system execution logs, and performs self-healing/exponential backoff when encountering errors.
*   **Interactive Simulation Panels**: Generates real-time, side-by-side debate logs, simulated candidate responses, tenure stability analytics, and direct comparisons.

### 4. Advanced Career DNA & Knowledge Graphs
*   **Interactive 2D/3D Graph Views**: Maps universities, company histories, core skills, and candidate nodes using structured D3 layouts, highlighting hidden relationship patterns (e.g., shared alumni networks).
*   **Career DNA Visualizer**: Visualizes structural competencies, target salary indexes, tenure risks, and skills gaps using custom-drawn canvas structures.

### 5. Enterprise Security & Administration Controls
*   **Fine-Grained RBAC Hierarchy**: Real-time privilege selector among Recruiter, Hiring Manager, and Executive System Admin profiles.
*   **Platform Audit Logs**: An interactive event grid logging secure actions, file uploads, role modifications, and API key verification updates.
*   **Corporate Webhook Notifications**: Real-time subscription controls for Slack, Teams, and standard email webhooks.

---

## 🎨 Design System & Visual Tokens (`DESIGN_SYSTEM.md`)

This platform adheres strictly to a custom functional minimalist design specification:
*   **Aesthetic Principle**: Zero gratuitous clutter. Balanced negative space, crisp 1px borders, and rigid geometric layouts.
*   **Typography Focus**: Satoshi (Display Headings), Inter (Primary Interface UI), and Geist Mono / JetBrains Mono (Technical Data & Code elements).
*   **Functional Color System**:
    *   `Slate Gray (50 - 900)`: Our neutral framework base.
    *   `Indigo (600 - 700)`: Denotes brand actions, select triggers, and primary focuses.
    *   `Emerald (500)`: Denotes successful hires and high-retention stability.
    *   `Amber (500)`: Signals moderate retention risks or pending actions.
    *   `Rose (500)`: Highlights high attritions, critical system logs, or system errors.

---

## 📁 System Architecture & Directory Layout

```
├── .env.example                     # Environment setup template
├── .gitignore                       # Persisted file exclusions
├── AGENTIC_SYSTEM.md                # Multi-agent graph architecture spec
├── DESIGN_SYSTEM.md                 # Design system guidelines
├── KNOWLEDGE_GRAPH.md               # Semantic entity mapping spec
├── PRODUCT_DESIGN_REDESIGN.md       # Product design philosophy
├── SECURITY_AUDIT.md                # Threat models & audit checklists
├── index.html                       # Base application container
├── package.json                     # Dependency manifests & run scripts
├── tsconfig.json                    # TypeScript compiler preferences
├── vite.config.ts                   # Bundler settings
└── src/
    ├── App.tsx                      # Main screen manager & entry router
    ├── index.css                    # Tailwind imports, font variables & themes
    ├── main.tsx                     # Production mounting script
    ├── types.ts                     # System-wide type contracts and interfaces
    ├── ai/                          # LLM interactions and reasoning engines
    ├── context/                     # Global state context hooks
    │   ├── NotificationContext.tsx  # Toast systems and alert banners
    │   ├── SearchContext.tsx        # Centralized search, filtering & tokenizers
    │   └── ThemeAndDensityContext.tsx # Accessibility text scaling & spacing controls
    └── components/                  # Enterprise dashboard views
        ├── Navigation.tsx           # Collapsible hover sidebar navigator
        ├── Header.tsx               # Command Hub search pill & notifications bar
        ├── DashboardView.tsx        # Executive statistics dashboard
        ├── CandidatesView.tsx       # Talent Roster list with deep filters
        ├── JobsView.tsx             # Career vacancy builder & requirements
        ├── BoardroomView.tsx        # Agent debate board
        ├── SimulatorView.tsx        # Candidate interview simulation
        ├── KnowledgeGraphView.tsx   # Semantic relationship network explorer
        ├── CareerDNAView.tsx        # Candidate skill competencies
        ├── ResumeChecker.tsx        # Interactive parser & scoring portal
        ├── SettingsView.tsx         # Platform configurations and API management
        └── enterprise/              # Corporate administration views
            ├── AuthPortal.tsx       # Secure identity portals
            ├── AdminPortalView.tsx  # JWT control & platform diagnostics
            ├── OrgManagementView.tsx# Workspace managers & RBAC overrides
            ├── SettingsDashboard.tsx# Enterprise-level preferences
            └── CommandPalette.tsx   # ⌘K Command palette component
```

---

## 🛠️ Development & Production Workflows

### Prerequisites
Ensure you have **Node.js** (v18+) and **npm** installed on your machine.

### Installation
Populate your local dependencies by running:
```bash
npm install
```

### Run Local Development Server
Launch the hot-reloading development environment on port 3000:
```bash
npm run dev
```

### Code Validation & Linting
Validate type safety, syntax consistency, and formatting constraints:
```bash
npm run lint
```

### Compile Production Build
Bundle and compile the static code assets into `/dist` for secure deployment:
```bash
npm run build
```

---

## ✨ Developed Under Best Coding Standards
*   **Strict Type Integrity**: Zero raw implicit `any` fallbacks.
*   **Modular Component Pattern**: Clear separation of concern across context state layers, visual components, and utility helpers.
*   **Responsive Fluidity**: Desktop-first precision pairing gracefully with mobile-first media queries to safeguard layouts across all screen boundaries.
