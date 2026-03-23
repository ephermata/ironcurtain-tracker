"use client";

import { useCallback, useEffect, useState } from "react";
import { PlatformCard } from "@/components/PlatformCard";
import { SummaryPanel } from "@/components/SummaryPanel";

type PlatformStatus = "loading" | "ok" | "unconfigured" | "error";

interface Result {
  id: string;
  title: string;
  body: string;
  author: string;
  url: string;
  score: number;
  created_at: string;
  subreddit?: string;
}

interface SetupInstructions {
  title: string;
  steps: string[];
  note?: string;
}

interface PlatformState {
  status: PlatformStatus;
  results: Result[];
  error?: string;
  setupInstructions?: SetupInstructions;
}

interface SummaryState {
  status: "idle" | "loading" | "ok" | "error";
  summary?: string;
  trends?: string[];
  sentiment?: string;
  error?: string;
}

const PLATFORMS = [
  { key: "reddit", name: "Reddit", icon: "🤖" },
  { key: "brave", name: "Brave Web Search", icon: "🦁" },
  { key: "x", name: "X (Twitter)", icon: "✖" },
  { key: "threads", name: "Threads", icon: "🧵" },
] as const;

export default function Home() {
  const [platforms, setPlatforms] = useState<Record<string, PlatformState>>({
    reddit: { status: "loading", results: [] },
    brave: { status: "loading", results: [] },
    x: { status: "loading", results: [] },
    threads: { status: "loading", results: [] },
  });
  const [summary, setSummary] = useState<SummaryState>({ status: "idle" });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchSummary = useCallback(async (results: Result[]) => {
    if (results.length === 0) {
      setSummary({ status: "idle" });
      return;
    }
    setSummary({ status: "loading" });
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ results }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Summarize failed");
      setSummary({
        status: "ok",
        summary: data.summary,
        trends: data.trends,
        sentiment: data.sentiment,
      });
    } catch (err) {
      setSummary({ status: "error", error: err instanceof Error ? err.message : String(err) });
    }
  }, []);

  const runSearch = useCallback(async () => {
    // Reset all to loading
    setPlatforms({
      reddit: { status: "loading", results: [] },
      brave: { status: "loading", results: [] },
      x: { status: "loading", results: [] },
      threads: { status: "loading", results: [] },
    });
    setSummary({ status: "idle" });

    const allResults: Result[] = [];

    // Fetch all platforms in parallel
    await Promise.all(
      PLATFORMS.map(async ({ key }) => {
        try {
          const res = await fetch(`/api/search/${key}`);
          const data = await res.json();

          setPlatforms((prev) => ({
            ...prev,
            [key]: {
              status: data.status,
              results: data.results ?? [],
              error: data.error,
              setupInstructions: data.setupInstructions,
            },
          }));

          if (data.status === "ok" && data.results?.length > 0) {
            allResults.push(...data.results);
          }
        } catch (err) {
          setPlatforms((prev) => ({
            ...prev,
            [key]: {
              status: "error",
              results: [],
              error: err instanceof Error ? err.message : String(err),
            },
          }));
        }
      })
    );

    setLastUpdated(new Date());

    if (allResults.length > 0) {
      await fetchSummary(allResults);
    } else {
      setSummary({ status: "idle" });
    }
  }, [fetchSummary]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  const totalResults = Object.values(platforms).reduce(
    (sum, p) => sum + p.results.length,
    0
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              IronCurtain Mention Tracker
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Monitoring: <span className="font-mono text-gray-700">&quot;niels provos ironcurtain&quot;</span>
              {lastUpdated && (
                <> &bull; Updated {lastUpdated.toLocaleTimeString()}</>
              )}
              {totalResults > 0 && (
                <> &bull; {totalResults} total result{totalResults !== 1 ? "s" : ""}</>
              )}
            </p>
          </div>
          <button
            onClick={runSearch}
            className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors font-medium"
          >
            <span>↻</span> Refresh
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* AI Summary */}
        <SummaryPanel
          status={summary.status}
          summary={summary.summary}
          trends={summary.trends}
          sentiment={summary.sentiment}
          error={summary.error}
        />

        {/* Platform grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PLATFORMS.map(({ key, name, icon }) => (
            <PlatformCard
              key={key}
              name={name}
              icon={icon}
              status={platforms[key].status}
              results={platforms[key].results}
              error={platforms[key].error}
              setupInstructions={platforms[key].setupInstructions}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
