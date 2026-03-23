"use client";

import { ResultItem } from "./ResultItem";

interface SetupInstructions {
  title: string;
  steps: string[];
  note?: string;
}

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

interface PlatformCardProps {
  name: string;
  icon: string;
  status: "loading" | "ok" | "unconfigured" | "error";
  results?: Result[];
  error?: string;
  setupInstructions?: SetupInstructions;
}

function SkeletonItem() {
  return (
    <div className="border border-gray-200 rounded-lg p-3 animate-pulse">
      <div className="h-3 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-2 bg-gray-100 rounded w-full mb-1" />
      <div className="h-2 bg-gray-100 rounded w-1/2" />
    </div>
  );
}

export function PlatformCard({
  name,
  icon,
  status,
  results = [],
  error,
  setupInstructions,
}: PlatformCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="font-semibold text-gray-800">{name}</span>
        </div>
        <StatusBadge status={status} count={results.length} />
      </div>

      {/* Body */}
      <div className="flex-1 p-4 overflow-y-auto max-h-[520px]">
        {status === "loading" && (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => <SkeletonItem key={i} />)}
          </div>
        )}

        {status === "ok" && results.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-8">No mentions found.</p>
        )}

        {status === "ok" && results.length > 0 && (
          <div className="space-y-3">
            {results.map((r) => (
              <ResultItem
                key={r.id}
                title={r.title}
                body={r.body}
                author={r.author}
                url={r.url}
                score={r.score}
                created_at={r.created_at}
                subreddit={r.subreddit}
              />
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4">
            <p className="text-sm font-medium text-red-700">Search failed</p>
            <p className="text-xs text-red-600 mt-1 font-mono">{error}</p>
          </div>
        )}

        {status === "unconfigured" && setupInstructions && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
            <p className="text-sm font-semibold text-amber-800 mb-3">
              {setupInstructions.title}
            </p>
            <ol className="space-y-2">
              {setupInstructions.steps.map((step, i) => (
                <li key={i} className="flex gap-2 text-xs text-amber-700">
                  <span className="font-bold shrink-0">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {setupInstructions.note && (
              <p className="text-xs text-amber-600 mt-3 italic">{setupInstructions.note}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status, count }: { status: string; count: number }) {
  if (status === "loading") {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 animate-pulse">
        Loading…
      </span>
    );
  }
  if (status === "ok") {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
        {count} result{count !== 1 ? "s" : ""}
      </span>
    );
  }
  if (status === "unconfigured") {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
        Setup needed
      </span>
    );
  }
  return (
    <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-medium">
      Error
    </span>
  );
}
