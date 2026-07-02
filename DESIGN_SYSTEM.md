# REDROB TALENT DNA: WORLD-CLASS DESIGN SYSTEM SPECIFICATION

**Author:** Principal Design Systems Architect & Lead Brand Designer  
**Status:** Approved / Production-Ready  
**Design Quality Standard:** Stripe / Linear Quality Consistency  
**Typography Focus:** Satoshi (Display), Inter (Primary/Body), Geist (Secondary/Technical-Mono)  

---

## SECTION 1: SYSTEMIC DESIGN PRINCIPLES

This design system is built to establish a trust-oriented, high-efficiency workspace. It emphasizes typographic authority, rigid geometric grids, functional color application, and motion feedback to elevate user productivity.

1.  **Aesthetic Rigor (Functional Minimalism):** Visual flair is replaced with perfect alignment, generous negative space, and strict typographic hierarchy.
2.  **Information Density:** Information is packed cleanly using compact font scaling and 1px border cards. This allows recruiters to consume complex candidate histories without scrolling or experiencing visual fatigue.
3.  **Color Purpose:** Color is used exclusively to denote status, highlight interactive keys, or separate distinct structural tabs.

---

## SECTION 2: TYPOGRAPHY FRAMEWORK & FONT SCALE

Our typography scale utilizes a hybrid three-family approach to balance editorial authority, user interface usability, and data readability.

```
       +-----------------------------------------------------+
       |                 TYPOGRAPHIC FAMILY                  |
       +-----------------------------------------------------+
       |                                                     |
       |  Satoshi (Display Headings)                         |
       |  - Elegant, high-character geometry                 |
       |  - Used for large headers, metric values            |
       |                                                     |
       |  Inter (Primary Interface & Body)                   |
       |  - Neutral, highly legible sans-serif               |
       |  - Used for UI controls, inputs, body text          |
       |                                                     |
       |  Geist / Geist Mono (Technical Data & Code)         |
       |  - High-density monospaced typeface                 |
       |  - Used for timestamps, status chips, scores        |
       |                                                     |
       +-----------------------------------------------------+
```

### 2.1 Font Families (Tailwind Configuration Tokens)
```css
@theme {
  --font-display: "Satoshi", "Inter", sans-serif;
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-mono: "Geist Mono", "JetBrains Mono", monospace;
}
```

### 2.2 Typographic Scale (Scale Factor: 1.25 Major Third)

| Token | Size (px) | Line Height | Tracking | Weight (Weight Token) | Ideal Application |
|---|---|---|---|---|---|
| `text-display-2xl` | 40px | 48px | `-0.03em` | Bold (`700`) | Main Hero Headings |
| `text-display-xl` | 32px | 38px | `-0.02em` | SemiBold (`600`) | Dashboard Metric Headers |
| `text-h1` | 24px | 30px | `-0.02em` | Medium (`500`) | View Titles |
| `text-h2` | 20px | 26px | `-0.01em` | Medium (`500`) | Card Header Titles |
| `text-body-lg` | 16px | 24px | `0` | Regular (`400`) | Descriptive Introductions |
| `text-body-md` | 14px | 20px | `0` | Regular (`400`) | Main Paragraphs, Tables |
| `text-control` | 13px | 18px | `0` | Medium (`500`) | Buttons, Form Inputs |
| `text-label-sm` | 12px | 16px | `+0.01em` | Medium (`500`) | Sidebar Metadata Labels |
| `text-mono-xs` | 11px | 14px | `+0.02em` | Regular (`400`) | System Status, Indicators |

---

## SECTION 3: SPACING SCALE & GRID SYSTEM

We use a strict **8px (0.5rem) linear grid** to ensure layout consistency across all view dimensions.

### 3.1 Spacing Scale

| Token | Size (rem) | Size (px) | Application |
|---|---|---|---|
| `--space-1` | `0.125rem` | 2px | Divider lines, subtle border paddings |
| `--space-2` | `0.25rem` | 4px | Small badge paddings, tag borders |
| `--space-3` | `0.375rem` | 6px | Intermediate margins |
| `--space-4` | `0.5rem` | 8px | Base component padding (standard labels) |
| `--space-6` | `0.75rem` | 12px | Dropdown menu list-items padding |
| `--space-8` | `1.0rem` | 16px | Standard card padding, button containers |
| `--space-12` | `1.5rem` | 24px | Outer margins of cards, section gaps |
| `--space-16` | `2.0rem` | 32px | Dashboard row spacing, hero padding |
| `--space-24` | `3.0rem` | 48px | Giant section spacing, landing gaps |

---

### 3.2 Responsive Grid & Containment System

We structure screens using a multi-grid layout system tailored to high-density workflow interfaces:

```
+----------------------------------------------------------------------------------------------------+
|                                    12-COLUMN RESPONSIBLE GRID                                      |
+----------------------------------------------------------------------------------------------------+
|  [ Col 1 ] [ Col 2 ] [ Col 3 ] [ Col 4 ] [ Col 5 ] [ Col 6 ] [ Col 7 ] [ Col 8 ] [ Col 9 ] ...     |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  Container Containment Constraints:                                                                |
|  - Fluid Range:     `w-full mx-auto` (responsive layout)                                           |
|  - Maximum Bound:   `max-w-[1440px]` (prevents ultra-wide stretching on large monitors)            |
|  - Responsive Gaps: `gap-4 (16px)` on mobile/tablet -> `gap-6 (24px)` on desktop displays           |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

*   **12-Column Layout:** The primary grid used to structure layouts, allowing flexible column spans (e.g., side-by-side or three-column arrangements).
*   **Grid Gaps:** Structured using `--space-6` (24px) for desktop and `--space-4` (16px) for tablet/mobile.
*   **Max-Width Container Bound:** All main dashboard wrappers are clamped to `max-w-[1440px]` to maintain layout integrity on wide monitors.

---

## SECTION 4: FUNCTIONAL COLOR SYSTEM

Colors are defined around a neutral slate core, paired with specific functional colors to indicate status and state with maximum clarity.

### 4.1 Color Palette Definitions

```
       NEUTRAL BASES (Slate Gray)
       =============================================================================
       - 50:  #f8fafc (App background canvas)
       - 100: #f1f5f9 (Borders, inactive tabs, divider lines)
       - 200: #e2e8f0 (Hover borders, search input wraps)
       - 500: #64748b (Secondary descriptions, metadata)
       - 900: #0f172a (Primary headings, high-contrast labels)

       BRAND & ACTIONS (Indigo & Sky)
       =============================================================================
       - Indigo 600: #4f46e5 (Primary buttons, selected tabs, focus indicators)
       - Indigo 700: #4338ca (Primary hover)
       - Sky 600:    #0284c7 (Semantic text highlights, secondary indicators)

       STATUS & SIGNALING (Functional alerts)
       =============================================================================
       - Emerald 500: #10b981 (Approved, hired status, high-retention flag)
       - Amber 500:   #f59e0b (Slight risk, pending review status)
       - Rose 500:    #f43f5e (High-risk, warning alert, skip recommendation)
```

---

## SECTION 5: COMPONENT DESIGN TOKENS (LIGHT vs. DARK MODE)

We map semantic colors to component states, ensuring consistency in look and feel across light and dark modes.

```
+----------------------------------------------------------------------------------------------------+
|                                   LIGHT VS. DARK COMPONENT TOKENS                                  |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|   Element               Light Mode (Default)                  Dark Mode                            |
|   ====================================================================================             |
|   Canvas Background     `bg-slate-50` (#f8fafc)              `bg-[#090d16]` (Deep navy)            |
|   Card Surface          `bg-white` (#ffffff)                 `bg-[#121824]` (Steel blue)           |
|   Card Border           `border-slate-100` (#f1f5f9)         `border-[#1e293b]` (Slate-800)        |
|   Primary Text          `text-slate-900` (#0f172a)           `text-[#f8fafc]`                      |
|   Secondary Text        `text-slate-500` (#64748b)           `text-[#94a3b8]`                      |
|   Primary Button        `bg-indigo-600 hover:bg-indigo-700`  `bg-indigo-500 hover:bg-indigo-600`   |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

### 5.1 Interactive Control Token Specifications

*   **Focus Ring:** `ring-2 ring-indigo-500 ring-offset-2` (using a clean 2px offset to maintain element boundaries).
*   **Form Field:**
    *   **Normal:** `bg-white border-slate-200 text-slate-900 rounded`
    *   **Focus:** `border-indigo-500 ring-1 ring-indigo-500`
    *   **Disabled:** `bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed`
*   **Shadow System:**
    *   **Card Low:** `shadow-sm` (`0 1px 2px 0 rgba(0, 0, 0, 0.05)`)
    *   **Modal/Dropdown High:** `shadow-lg` (`0 10px 15px -3px rgba(0, 0, 0, 0.1)`)

---

## SECTION 6: DESIGN CONSISTENCY VERIFICATION TEST

To verify styling and spacing integrity, use this compliant React component template in views that render dashboard items:

```tsx
import React from "react";

interface EvaluationItemProps {
  candidateName: string;
  roleTitle: string;
  matchScore: number;
  status: "hired" | "pending" | "declined";
}

export const EvaluationItem: React.FC<EvaluationItemProps> = ({
  candidateName,
  roleTitle,
  matchScore,
  status
}) => {
  const statusColors = {
    hired: "bg-emerald-50 text-emerald-700 border-emerald-100",
    pending: "bg-amber-50 text-amber-700 border-amber-100",
    declined: "bg-rose-50 text-rose-700 border-rose-100"
  };

  return (
    <div className="bg-white dark:bg-[#121824] border border-slate-100 dark:border-slate-800 rounded-lg p-4 flex items-center justify-between gap-4 shadow-sm hover:border-slate-200 dark:hover:border-slate-700 transition-all">
      <div className="flex flex-col gap-1">
        <span className="font-display font-medium text-slate-900 dark:text-slate-100 tracking-tight text-body-md">
          {candidateName}
        </span>
        <span className="font-sans text-xs text-slate-500 dark:text-slate-400">
          {roleTitle}
        </span>
      </div>
      
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs font-semibold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-1 rounded">
          {matchScore}% Match
        </span>
        <span className={`text-[10px] font-mono uppercase tracking-wider font-semibold border px-2 py-0.5 rounded ${statusColors[status]}`}>
          {status}
        </span>
      </div>
    </div>
  );
};
```

This specification provides a comprehensive, unified design system, ensuring Stripe-quality consistency and a polished user interface across the Redrob Talent DNA platform.
