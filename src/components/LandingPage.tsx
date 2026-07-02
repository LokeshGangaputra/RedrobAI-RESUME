import React, { useState } from "react";
import { 
  ArrowRight, 
  Cpu, 
  Fingerprint, 
  TrendingUp, 
  Users, 
  ShieldCheck, 
  Zap, 
  Sparkles, 
  Database, 
  Radar, 
  Activity, 
  Compass, 
  Award,
  Star
} from "lucide-react";
import { motion } from "motion/react";

interface LandingPageProps {
  onLaunch: () => void;
}

export default function LandingPage({ onLaunch }: LandingPageProps) {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");

  const fadeUpVariant = {
    hidden: { opacity: 0, y: 24 },
    visible: (custom: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, delay: custom * 0.1, ease: [0.16, 1, 0.3, 1] as any }
    })
  };

  const features = [
    {
      icon: <Fingerprint className="w-5 h-5 text-indigo-600" />,
      title: "Career DNA Engine",
      description: "Synthesize dimensional scores across Learning Velocity, Technical IQ, Execution Ability, and Innovation Index instead of counting keywords."
    },
    {
      icon: <Cpu className="w-5 h-5 text-indigo-600" />,
      title: "Multi-Agent Boardroom",
      description: "Trigger autonomous AI evaluations from CTO, CEO, HR, and PM agents debating candidate suitability for custom vacancies."
    },
    {
      icon: <Compass className="w-5 h-5 text-indigo-600" />,
      title: "Hidden Gem Detector",
      description: "Surface outstanding outliers who lack traditional pedigrees but exhibit near-limitless potential based on pure portfolio metrics."
    },
    {
      icon: <Activity className="w-5 h-5 text-indigo-600" />,
      title: "Hiring Outcome Simulator",
      description: "Model 12-month business impact, retention stability, productivity velocity, and promotion indexes before issuing an offer."
    },
    {
      icon: <Sparkles className="w-5 h-5 text-indigo-600" />,
      title: "Recruiter Copilot",
      description: "Query candidate parameters naturally using high-context semantic search: 'Who is our strongest systems coder with leadership potentials?'"
    },
    {
      icon: <Database className="w-5 h-5 text-indigo-600" />,
      title: "RAG Knowledge Graph",
      description: "Instantly visualization semantic connections connecting candidates, practical domains, direct projects, and historical achievements."
    }
  ];

  const stats = [
    { value: "94%", label: "Analytical Precision Alignment" },
    { value: "2.4x", label: "Hidden Gem Discovery Velocity" },
    { value: "40%", label: "Decrease in Onboarding Turnover" },
    { value: "70+", label: "Fortune-500 Recruiting Cohorts" }
  ];

  const pricingTiers = [
    {
      name: "Outgrowth Sandbox",
      price: billingCycle === "annual" ? "2,400" : "249",
      period: billingCycle === "annual" ? "yr" : "mo",
      description: "For rapid seed scaling and founders looking to filter high-potential outliers immediately.",
      features: [
        "Up to 25 Resume Ingestions / mo",
        "Standard Career DNA profiling",
        "Autonomous CTO Boardroom agent",
        "Local Recruiter Copilot assistance",
        "Basic Knowledge Graph exploration"
      ],
      popular: false
    },
    {
      name: "Prism Enterprise",
      price: billingCycle === "annual" ? "8,900" : "890",
      period: billingCycle === "annual" ? "yr" : "mo",
      description: "Our premium tier for high-growth SaaS teams seeking exhaustive pre-onboarding simulation logs.",
      features: [
        "Unlimited Resume parses (Gemini Pro backplane)",
        "Exhaustive Multi-Agent Boardroom debates",
        "12-Month Future Outcome Simulator",
        "Advanced Semantic vector queries",
        "Full collaborative Workspace switchers",
        "Custom compliance audit reports API"
      ],
      popular: true
    }
  ];

  return (
    <div id="landing-root" className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      {/* HEADER NAVBAR */}
      <header id="landing-header" className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-slate-950 flex items-center justify-center rounded-xl shadow-md">
              <span className="font-mono text-white text-lg font-bold">O</span>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-950">TALENT ORACLE AI</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-medium">Hiring Intelligence</p>
            </div>
          </div>

          <nav id="landing-nav" className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-950 transition-colors">Platform Capabilities</a>
            <a href="#stats" className="hover:text-slate-950 transition-colors">Metrics</a>
            <a href="#pricing" className="hover:text-slate-950 transition-colors">Plans</a>
          </nav>

          <button 
            id="launch-app-btn-nav"
            onClick={onLaunch}
            className="group flex items-center gap-1.5 px-4 h-9 bg-slate-950 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold shadow-sm transition-all duration-200 cursor-pointer"
          >
            Launch Platform
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <section id="hero-sec" className="relative pt-20 pb-24 px-6 overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100">
        <div className="absolute inset-0 opacity-10 flex justify-center items-center pointer-events-none">
          <div className="w-[800px] h-[800px] rounded-full bg-indigo-200 blur-3xl animate-pulse" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div 
            custom={0}
            initial="hidden"
            animate="visible"
            variants={fadeUpVariant}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-full text-xs text-slate-600 font-medium shadow-sm mb-6"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
            <span>Next Generation Executive Recruitment Standard</span>
          </motion.div>

          <motion.h1 
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUpVariant}
            className="text-4xl sm:text-6xl font-bold text-slate-950 tracking-tight leading-[1.1] mb-6"
          >
            Predict Human Potential <br />
            <span id="hero-accent" className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-800 bg-clip-text text-transparent">
              Beyond Plain Resumes
            </span>
          </motion.h1>

          <motion.p 
            custom={2}
            initial="hidden"
            animate="visible"
            variants={fadeUpVariant}
            className="text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            The world's premium AI-powered hiring intelligence system. Discover high-growth outliers, simulate 12-month team alignment profiles, and trigger autonomous AI boardroom jury debates.
          </motion.p>

          <motion.div 
            custom={3}
            initial="hidden"
            animate="visible"
            variants={fadeUpVariant}
            className="flex flex-col sm:flex-row justify-center gap-4"
          >
            <button 
              id="hero-cta-launch"
              onClick={onLaunch}
              className="flex items-center justify-center gap-2 px-8 h-12 bg-slate-950 hover:bg-indigo-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/10 cursor-pointer active:scale-95 transition-all"
            >
              Start Hiring Smarter
              <ArrowRight className="w-4 h-4" />
            </button>
            <button 
              id="hero-cta-demo"
              onClick={onLaunch}
              className="px-8 h-12 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              Watch Interactive Demo
            </button>
          </motion.div>
        </div>
      </section>

      {/* METRICS SECTION */}
      <section id="stats" className="py-12 bg-slate-950 text-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center divide-slate-800 lg:divide-x">
            {stats.map((stat, i) => (
              <div key={i} className="p-4">
                <p className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-2 font-mono">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs text-indigo-600 uppercase tracking-widest font-mono font-bold mb-3">Enterprise Core Features</h2>
          <p className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            A venture-ready pipeline built for executive selection.
          </p>
          <p className="text-slate-600 mt-4">
            Legacy ATS systems parse keyword match percentages. Talent Oracle analyzes dimensional Career DNA, identifies hidden high-growth outliers, and projects exact team impact.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, i) => (
            <div 
              key={i} 
              id={`feat-card-${i}`}
              className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center mb-5 border border-slate-100">
                {feat.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-950 mb-2">{feat.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* REVOLUTIONARY HIGHLIGHT (ACCENT INSPIRED PIECE) */}
      <section id="accent-highlight" className="py-20 px-6 bg-slate-100 border-t border-b border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <span className="px-2.5 py-1 bg-white text-indigo-700 text-[10px] font-mono tracking-widest uppercase rounded-full border border-slate-200 font-bold">
              Autonomous Assessment Board
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 mt-4 leading-tight">
              Let specialized AI agents debate candidate fit before you spend hours interviewing.
            </h2>
            <p className="text-slate-600 mt-4 text-sm leading-relaxed">
              Our Multi-Agent Hiring Board triggers simulated deliberation. The CTO analyzes systems engineering velocity; HR verifies background risks; the CEO weighs long-term defensive moats, and the Sprint Lead analyzes Agile pipeline speed. Disagreements are surfaced clearly alongside computed consensus scores.
            </p>
            <button 
              id="highlight-trigger-app"
              onClick={onLaunch}
              className="mt-6 inline-flex items-center gap-1 text-xs text-indigo-600 font-bold hover:text-indigo-800"
            >
              Explore AI Debates <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-lg relative">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Radar className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold text-slate-800">Preview: AI Hiring Deliberations</span>
              </div>
              <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-[10px] font-mono font-semibold">Consensus Score: 92%</span>
            </div>
            
            <div className="space-y-4">
              <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                <p className="text-[10px] font-mono font-bold text-slate-400">CHIEF TECHNOLOGY OFFICER (CTO)</p>
                <p className="text-xs text-slate-700 italic mt-1 leading-relaxed">
                  "Marcus's custom Sims nearest-neighbor vector repository is elite. Standard high-brand pedigree candidates couldn't optimize SIMD memory if their career depended on it. Onboard him instantly."
                </p>
              </div>
              <div className="p-3.5 bg-indigo-50/50 border border-indigo-100/60 rounded-xl">
                <p className="text-[10px] font-mono font-bold text-indigo-600">HEAD OF HUMAN RESOURCES (HR)</p>
                <p className="text-xs text-slate-700 italic mt-1 leading-relaxed">
                  "While I acknowledge his systems intelligence, dropping out of standard CS degrees leaves empty certification flags. We must construct special visa and security audits to avoid legal bottlenecks."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-24 px-6 bg-white max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-xs text-indigo-600 uppercase tracking-widest font-mono font-bold mb-3">Enterprise Validation</h2>
          <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Vouched by global leaders of high-scale engineering pipelines.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              quote: "Traditional keyword matching is dead. Redrob Talent DNA helped us surface three self-taught software outliers who completely salvaged our sub-millisecond payments ledger system.",
              author: "VP of Engineering",
              company: "Payments SaaS Startup",
              stars: 5
            },
            {
              quote: "The multi-agent debate simulates a professional engineering board with shocking accuracy. The disagreements log has saved us upwards of 25 hours of wasted face-to-face debrief time.",
              author: "Staff Recruiter",
              company: "AI Foundations Lab",
              stars: 5
            },
            {
              quote: "Our hiring turnover dipped by 40% in two quarters. Simulating the business outcomes and 12-month promotion timelines with Gemini-backed Career DNA indexes has changed our HR formula completely.",
              author: "Chief Product Officer",
              company: "Venture Capital Tech Group",
              stars: 5
            }
          ].map((test, i) => (
            <div key={i} className="p-6 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between">
              <div>
                <div id={`stars-box-${i}`} className="flex gap-1 mb-4">
                  {[...Array(test.stars)].map((_, s) => <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-slate-700 text-sm italic leading-relaxed mb-6">"{test.quote}"</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">{test.author}</p>
                <p className="text-[10px] text-slate-500 font-mono font-medium">{test.company}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-24 px-6 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-xs text-indigo-600 uppercase tracking-widest font-mono font-bold mb-3">Honest SaaS Tier Matrix</h2>
            <p className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Investment plans scaled for high-growth squads.
            </p>
            
            <div id="pricing-selector" className="inline-flex items-center gap-1.5 px-1.5 py-1 bg-white border border-slate-200 rounded-full mt-6">
              <button 
                onClick={() => setBillingCycle("monthly")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${billingCycle === "monthly" ? "bg-slate-950 text-white shadow-sm" : "text-slate-600"}`}
              >
                Monthly Plan
              </button>
              <button 
                onClick={() => setBillingCycle("annual")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-all ${billingCycle === "annual" ? "bg-slate-950 text-white shadow-sm" : "text-slate-600"}`}
              >
                Annual Selection (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
            {pricingTiers.map((tier, i) => (
              <div 
                key={i} 
                id={`tier-${i}`}
                className={`p-8 bg-white border rounded-2xl flex flex-col justify-between relative shadow-sm hover:shadow-md transition-all duration-300 ${tier.popular ? "border-indigo-600 md:-translate-y-2 ring-1 ring-indigo-500/10" : "border-slate-200"}`}
              >
                {tier.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-indigo-600 text-[10px] font-mono tracking-widest text-white uppercase font-bold rounded-full">
                    Recommended Selection
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-bold text-slate-950 mb-1">{tier.name}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed mb-6">{tier.description}</p>
                  
                  <div className="flex items-baseline gap-1.5 mb-6">
                    <span className="text-sm font-semibold text-slate-500">$</span>
                    <span className="text-4xl font-extrabold text-slate-950 tracking-tight">{tier.price}</span>
                    <span className="text-sm text-slate-400 font-medium">/{tier.period}</span>
                  </div>

                  <hr className="border-slate-100 my-6" />

                  <ul className="space-y-3.5 mb-8">
                    {tier.features.map((feat, f) => (
                      <li key={f} className="flex items-start gap-2.5 text-xs text-slate-600">
                        <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button 
                  id={`cta-tier-btn-${i}`}
                  onClick={onLaunch}
                  className={`w-full py-3 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${tier.popular ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md" : "bg-slate-950 hover:bg-slate-800 text-white"}`}
                >
                  Acquire {tier.name} License
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="landing-footer" className="py-12 bg-slate-900 text-slate-400 border-t border-slate-800 px-6 mt-12 text-sm font-mono text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-1.5">
            <Award className="w-4 h-4 text-indigo-500" />
            <span className="text-xs text-slate-300 font-bold tracking-tight">TALENT ORACLE AI © 2026</span>
          </div>
          <p className="text-[11px] text-slate-500">
            System Backplane powered by Gemini-3.5 Flash Model. Made in secure Cloud Run containers. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
