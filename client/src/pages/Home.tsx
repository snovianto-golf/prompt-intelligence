/**
 * Home.tsx — Prompt Intelligence main page
 * Typographic brutalist aesthetic: stark black/white, heavy sans-serif,
 * thick geometric lines, abundant negative space.
 */

import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import type { PromptAnalysisResult } from "../../../server/routers";
import ScoreDisplay from "@/components/ScoreDisplay";
import PromptTypeBadge from "@/components/PromptTypeBadge";
import OutputSection from "@/components/OutputSection";
import CopyButton from "@/components/CopyButton";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<PromptAnalysisResult | null>(null);
  const [showTemplate, setShowTemplate] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const optimizeMutation = trpc.prompt.optimize.useMutation({
    onSuccess: (data) => {
      setResult(data);
      setShowTemplate(false);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    },
    onError: (err) => {
      toast.error("Analysis failed: " + err.message);
    },
  });

  const handleOptimize = () => {
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      toast.error("Please enter a prompt of at least 3 characters.");
      return;
    }
    setResult(null);
    optimizeMutation.mutate({ prompt: trimmed });
  };

  const isLoading = optimizeMutation.isPending;

  return (
    <div className="min-h-screen bg-white text-black font-sans">

      {/* ── TOP BAR ─────────────────────────────────────────────────────── */}
      <header className="border-b-[3px] border-black">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black" />
            <span className="text-sm font-mono font-semibold tracking-widest uppercase">
              Prompt Intelligence
            </span>
          </div>
          <span className="hidden sm:block text-xs font-mono text-black/40 tracking-widest uppercase">
            v1.0 — Credit Efficient
          </span>
        </div>
      </header>

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className="border-b-[3px] border-black">
        <div className="container py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end">
            {/* Left: headline */}
            <div>
              <p className="text-xs font-mono tracking-[0.3em] uppercase text-black/40 mb-6">
                [ AI Prompt Optimizer ]
              </p>
              <h1 className="text-[clamp(3rem,10vw,7rem)] font-black leading-[0.9] tracking-[-0.04em] uppercase">
                Make<br />
                Your<br />
                <span
                  className="inline-block"
                  style={{
                    WebkitTextStroke: "3px black",
                    color: "transparent",
                  }}
                >
                  Prompts
                </span>
                <br />
                Smarter.
              </h1>
            </div>
            {/* Right: description + stats */}
            <div className="space-y-8">
              <p className="text-lg font-light leading-relaxed text-black/70 max-w-sm">
                Paste any prompt. Get a quality score, deep analysis, an optimized
                rewrite, a super-concise version, and a simulated AI preview — all
                in one click.
              </p>
              <div className="grid grid-cols-3 gap-0 border-[3px] border-black">
                {[
                  { label: "Quality Score", value: "1–10" },
                  { label: "Output Sections", value: "7" },
                  { label: "Token Usage", value: "Low" },
                ].map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`p-4 ${i < 2 ? "border-r-[3px] border-black" : ""}`}
                  >
                    <div className="text-2xl font-black">{stat.value}</div>
                    <div className="text-xs font-mono text-black/50 mt-1 uppercase tracking-wider">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── INPUT SECTION ───────────────────────────────────────────────── */}
      <section className="border-b-[3px] border-black">
        <div className="container py-12">
          {/* Section label */}
          <div className="flex items-center gap-4 mb-8">
            <div className="w-10 h-[3px] bg-black" />
            <span className="text-xs font-mono tracking-[0.25em] uppercase">
              01 / Enter Your Prompt
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-start">
            {/* Textarea */}
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Write a blog post about climate change..."
                rows={7}
                maxLength={4000}
                className="w-full border-[3px] border-black p-5 text-base font-mono resize-none
                           placeholder:text-black/25 focus:outline-none focus:ring-0
                           bg-white text-black leading-relaxed"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handleOptimize();
                }}
              />
              <div className="absolute bottom-3 right-4 text-xs font-mono text-black/30">
                {prompt.length}/4000
              </div>
            </div>

            {/* Button + hint */}
            <div className="flex flex-col gap-4 lg:pt-0 pt-0">
              <button
                onClick={handleOptimize}
                disabled={isLoading}
                className="group relative bg-black text-white font-black text-sm tracking-widest
                           uppercase px-8 py-5 border-[3px] border-black
                           hover:bg-white hover:text-black transition-colors duration-150
                           disabled:opacity-40 disabled:cursor-not-allowed
                           whitespace-nowrap"
              >
                {isLoading ? (
                  <span className="flex items-center gap-3">
                    <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Analyzing...
                  </span>
                ) : (
                  "Optimize Prompt →"
                )}
              </button>
              <p className="text-xs font-mono text-black/40 text-center">
                ⌘ + Enter to run
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── LOADING STATE ───────────────────────────────────────────────── */}
      {isLoading && (
        <section className="border-b-[3px] border-black bg-black text-white">
          <div className="container py-10">
            <div className="flex items-center gap-6">
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-8 bg-white"
                    style={{
                      animation: `loadBar 0.8s ease-in-out ${i * 0.12}s infinite alternate`,
                    }}
                  />
                ))}
              </div>
              <div>
                <p className="text-xl font-black uppercase tracking-tight">
                  Analyzing your prompt
                </p>
                <p className="text-sm font-mono text-white/50 mt-1">
                  Scoring · Detecting type · Generating optimizations
                </p>
              </div>
            </div>
          </div>
          <style>{`
            @keyframes loadBar {
              from { transform: scaleY(0.3); opacity: 0.4; }
              to   { transform: scaleY(1);   opacity: 1; }
            }
          `}</style>
        </section>
      )}

      {/* ── RESULTS ─────────────────────────────────────────────────────── */}
      {result && (
        <div ref={resultsRef}>

          {/* Results header bar */}
          <div className="border-b-[3px] border-black bg-black text-white">
            <div className="container py-5 flex flex-wrap items-center gap-6">
              <span className="text-xs font-mono tracking-[0.3em] uppercase text-white/50">
                Analysis Results
              </span>
              <PromptTypeBadge type={result.promptType} />
              <div className="ml-auto flex items-center gap-3">
                <span className="text-xs font-mono text-white/40">Quality Score</span>
                <span className="text-3xl font-black">{result.score}</span>
                <span className="text-lg font-light text-white/40">/10</span>
              </div>
            </div>
          </div>

          {/* Score + Overview */}
          <section className="border-b-[3px] border-black">
            <div className="container py-12">
              <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 items-center">
                <ScoreDisplay score={result.score} />
                <div>
                  <h2 className="text-4xl font-black uppercase tracking-tight mb-2">
                    {result.score >= 8
                      ? "Strong Prompt"
                      : result.score >= 5
                      ? "Needs Refinement"
                      : "Significant Issues"}
                  </h2>
                  <p className="text-black/60 font-light text-lg leading-relaxed max-w-xl">
                    {result.score >= 8
                      ? "Your prompt is well-structured and clear. The optimizations below will push it further."
                      : result.score >= 5
                      ? "Your prompt has a solid foundation but lacks some specificity and context."
                      : "Your prompt needs significant improvement in clarity, context, and specificity."}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {result.issues.slice(0, 2).map((issue, i) => (
                      <span
                        key={i}
                        className="border-[2px] border-black text-xs font-mono px-3 py-1 uppercase tracking-wider"
                      >
                        ⚠ {issue}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 02 — Prompt Analysis */}
          <OutputSection
            index="02"
            title="Prompt Analysis"
            accent="black"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border-[3px] border-black">
              {/* Issues */}
              <div className="p-6 md:border-r-[3px] border-black border-b-[3px] md:border-b-0">
                <h3 className="text-xs font-mono tracking-[0.25em] uppercase text-black/50 mb-4">
                  Issues Found
                </h3>
                {result.issues.length === 0 ? (
                  <p className="text-sm font-mono text-black/40">No issues detected.</p>
                ) : (
                  <ul className="space-y-3">
                    {result.issues.map((issue, i) => (
                      <li key={i} className="flex gap-3 items-start">
                        <span className="mt-0.5 flex-shrink-0 w-5 h-5 bg-black text-white text-xs font-black flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="text-sm leading-relaxed">{issue}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {/* Missing Info */}
              <div className="p-6">
                <h3 className="text-xs font-mono tracking-[0.25em] uppercase text-black/50 mb-4">
                  Missing Information
                </h3>
                {result.missingInfo.length === 0 ? (
                  <p className="text-sm font-mono text-black/40">Nothing missing.</p>
                ) : (
                  <ul className="space-y-3">
                    {result.missingInfo.map((info, i) => (
                      <li key={i} className="flex gap-3 items-start">
                        <span className="mt-0.5 flex-shrink-0 text-black/40 font-mono text-xs">
                          →
                        </span>
                        <span className="text-sm leading-relaxed">{info}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </OutputSection>

          {/* 03 — Optimized Prompt */}
          <OutputSection
            index="03"
            title="Optimized Prompt"
            accent="black"
            dark
          >
            <div className="relative">
              <div
                className="border-[3px] border-white/30 p-6 font-mono text-sm leading-relaxed
                            text-white/90 whitespace-pre-wrap bg-white/5"
              >
                {result.optimizedPrompt}
              </div>
              <div className="mt-4 flex justify-end">
                <CopyButton text={result.optimizedPrompt} dark />
              </div>
            </div>
          </OutputSection>

          {/* 04 — Super Prompt */}
          <OutputSection
            index="04"
            title="Super Prompt"
            subtitle="Concise · Max 10 lines · Essential only"
            accent="black"
          >
            <div className="relative border-l-[5px] border-black pl-6">
              <pre
                className="font-mono text-sm leading-relaxed whitespace-pre-wrap text-black
                           overflow-x-auto"
              >
                {result.superPrompt}
              </pre>
              <div className="mt-4 flex justify-end">
                <CopyButton text={result.superPrompt} />
              </div>
            </div>
          </OutputSection>

          {/* 05 — Simulated AI Response */}
          <OutputSection
            index="05"
            title="Simulated AI Response"
            subtitle="2–3 sentence preview"
            accent="black"
            dark
          >
            <div className="border-[3px] border-white/20 p-6">
              <div className="flex gap-3 mb-4">
                <div className="w-6 h-6 bg-white/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-black text-white">AI</span>
                </div>
                <p className="text-white/80 text-base leading-relaxed font-light">
                  {result.simulatedResponse}
                </p>
              </div>
              <p className="text-xs font-mono text-white/30 mt-2 border-t border-white/10 pt-3">
                ↑ Simulated preview only — actual AI responses will vary
              </p>
            </div>
          </OutputSection>

          {/* 06 — Prompt Type Insights */}
          <OutputSection
            index="06"
            title="Prompt Type Insights"
            accent="black"
          >
            <PromptTypeInsights type={result.promptType} score={result.score} />
          </OutputSection>

          {/* 07 — Reusable Template (collapsible) */}
          <OutputSection
            index="07"
            title="Reusable Template"
            subtitle="Optional · Click to expand"
            accent="black"
          >
            <button
              onClick={() => setShowTemplate(!showTemplate)}
              className="w-full border-[3px] border-black p-4 flex items-center justify-between
                         hover:bg-black hover:text-white transition-colors duration-150 group"
            >
              <span className="text-sm font-mono tracking-wider uppercase">
                {showTemplate ? "Hide Template" : "Show Reusable Template"}
              </span>
              <span className="text-lg font-black">{showTemplate ? "−" : "+"}</span>
            </button>
            {showTemplate && (
              <div className="border-[3px] border-t-0 border-black p-6">
                <pre
                  className="font-mono text-sm leading-relaxed whitespace-pre-wrap text-black
                             overflow-x-auto"
                >
                  {result.reusableTemplate}
                </pre>
                <div className="mt-4 flex justify-end">
                  <CopyButton text={result.reusableTemplate} />
                </div>
              </div>
            )}
          </OutputSection>

          {/* Try Again CTA */}
          <section className="border-t-[3px] border-black bg-black text-white">
            <div className="container py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <p className="text-xl font-black uppercase tracking-tight">
                  Analyze another prompt?
                </p>
                <p className="text-sm font-mono text-white/40 mt-1">
                  Each analysis is independent and credit-efficient.
                </p>
              </div>
              <button
                onClick={() => {
                  setResult(null);
                  setPrompt("");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="border-[3px] border-white text-white font-black text-sm
                           tracking-widest uppercase px-8 py-4
                           hover:bg-white hover:text-black transition-colors duration-150"
              >
                ← Start Over
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      {!result && !isLoading && (
        <footer className="border-t-[3px] border-black mt-auto">
          <div className="container py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs font-mono text-black/30 uppercase tracking-widest">
              Prompt Intelligence — Powered by Manus AI
            </p>
            <p className="text-xs font-mono text-black/30">
              No external APIs · Structured outputs · Low token usage
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}

/* ── Prompt Type Insights helper component ─────────────────────────────────── */
function PromptTypeInsights({ type, score }: { type: string; score: number }) {
  const insights: Record<string, { tips: string[]; color: string }> = {
    "Content Creation": {
      color: "#16a34a",
      tips: [
        "Specify the target audience and tone (formal, casual, persuasive).",
        "Include word count or format constraints.",
        "Mention the platform or medium (blog, social, email).",
      ],
    },
    "Education": {
      color: "#2563eb",
      tips: [
        "Define the learner's level (beginner, intermediate, expert).",
        "Specify learning objectives clearly.",
        "Request examples, analogies, or exercises for better retention.",
      ],
    },
    "Programming": {
      color: "#7c3aed",
      tips: [
        "Specify the language, framework, and version.",
        "Include input/output examples or test cases.",
        "Mention performance or style constraints (e.g., no external libraries).",
      ],
    },
    "Research": {
      color: "#4338ca",
      tips: [
        "Define the scope, time range, and geographic focus.",
        "Specify the desired output format (summary, bullet points, citations).",
        "Indicate credibility requirements (peer-reviewed, primary sources).",
      ],
    },
    "Business": {
      color: "#ea580c",
      tips: [
        "Include industry context and company size.",
        "Specify the decision-maker or stakeholder audience.",
        "Define success metrics or KPIs for the output.",
      ],
    },
    "Creative Writing": {
      color: "#db2777",
      tips: [
        "Set the genre, tone, and narrative perspective.",
        "Provide character details or world-building constraints.",
        "Specify length and pacing expectations.",
      ],
    },
    "Data Analysis": {
      color: "#0d9488",
      tips: [
        "Describe the dataset structure and key variables.",
        "Specify the analysis goal (trend, correlation, anomaly detection).",
        "Request the output format (table, chart description, narrative).",
      ],
    },
    "Customer Support": {
      color: "#d97706",
      tips: [
        "Define the product/service context clearly.",
        "Specify the tone (empathetic, professional, concise).",
        "Include escalation criteria or resolution boundaries.",
      ],
    },
    "General": {
      color: "#6b7280",
      tips: [
        "Add a specific role or persona for the AI to adopt.",
        "Define the desired output format and length.",
        "Include relevant context or constraints.",
      ],
    },
  };

  const info = insights[type] ?? insights["General"];

  return (
    <div className="border-[3px] border-black">
      <div
        className="px-6 py-4 flex items-center gap-4"
        style={{ backgroundColor: info.color }}
      >
        <span className="text-white font-black text-xl uppercase tracking-tight">
          {type}
        </span>
        <span className="ml-auto text-white/70 text-xs font-mono uppercase tracking-widest">
          Detected Type
        </span>
      </div>
      <div className="p-6 space-y-3">
        <p className="text-xs font-mono text-black/50 uppercase tracking-widest mb-4">
          Tips for this prompt type:
        </p>
        {info.tips.map((tip, i) => (
          <div key={i} className="flex gap-3 items-start">
            <span
              className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-white text-xs font-black mt-0.5"
              style={{ backgroundColor: info.color }}
            >
              {i + 1}
            </span>
            <p className="text-sm leading-relaxed">{tip}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
