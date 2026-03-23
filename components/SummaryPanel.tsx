"use client";

interface SummaryPanelProps {
  status: "idle" | "loading" | "ok" | "error";
  summary?: string;
  trends?: string[];
  sentiment?: string;
  error?: string;
}

const sentimentColors: Record<string, string> = {
  positive: "bg-green-100 text-green-800",
  negative: "bg-red-100 text-red-800",
  neutral: "bg-gray-100 text-gray-700",
  mixed: "bg-blue-100 text-blue-800",
};

export function SummaryPanel({ status, summary, trends = [], sentiment, error }: SummaryPanelProps) {
  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">✦</span>
        <h2 className="text-base font-semibold text-indigo-900">AI Trend Summary</h2>
        {sentiment && status === "ok" && (
          <span
            className={`ml-auto text-xs px-2.5 py-0.5 rounded-full font-medium ${sentimentColors[sentiment] ?? sentimentColors.neutral}`}
          >
            {sentiment} sentiment
          </span>
        )}
      </div>

      {status === "idle" && (
        <p className="text-sm text-indigo-400 italic">Waiting for search results…</p>
      )}

      {status === "loading" && (
        <div className="space-y-2 animate-pulse">
          <div className="h-3 bg-indigo-200 rounded w-full" />
          <div className="h-3 bg-indigo-200 rounded w-5/6" />
          <div className="h-3 bg-indigo-200 rounded w-4/6" />
          <div className="mt-4 flex gap-2 flex-wrap">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-6 w-24 bg-purple-200 rounded-full" />
            ))}
          </div>
        </div>
      )}

      {status === "ok" && summary && (
        <div>
          <p className="text-sm text-gray-800 leading-relaxed">{summary}</p>
          {trends.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {trends.map((t, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-indigo-400 mt-0.5 shrink-0">▸</span>
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {status === "error" && (
        <div className="text-sm text-red-600">
          <p className="font-medium">Summary failed</p>
          <p className="text-xs mt-1 font-mono">{error}</p>
        </div>
      )}
    </div>
  );
}
