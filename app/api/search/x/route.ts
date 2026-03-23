import { NextResponse } from "next/server";

export async function GET() {
  const bearerToken = process.env.X_BEARER_TOKEN;

  if (!bearerToken) {
    return NextResponse.json({
      platform: "x",
      status: "unconfigured",
      results: [],
      setupInstructions: {
        title: "Connect X (Twitter) API",
        steps: [
          "Go to https://developer.twitter.com and sign in.",
          "Create a project and app under the Basic or higher tier.",
          "Navigate to your app's Keys and Tokens page.",
          "Copy the Bearer Token.",
          "Add it to your .env.local file: X_BEARER_TOKEN=your_token_here",
          "Restart the dev server.",
        ],
        note: "X API search requires a paid Basic tier ($100/month) or higher.",
      },
    });
  }

  // Live X search (when configured)
  try {
    const params = new URLSearchParams({
      query: "niels provos ironcurtain",
      max_results: "25",
      "tweet.fields": "created_at,author_id,public_metrics",
    });

    const res = await fetch(`https://api.twitter.com/2/tweets/search/recent?${params}`, {
      headers: { Authorization: `Bearer ${bearerToken}` },
    });

    if (!res.ok) {
      throw new Error(`X API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const results = (data.data ?? []).map((t: Record<string, unknown>) => ({
      id: t.id,
      platform: "x",
      title: String(t.text ?? "").slice(0, 100),
      body: String(t.text ?? ""),
      author: String(t.author_id ?? ""),
      url: `https://twitter.com/i/web/status/${t.id}`,
      score: (t.public_metrics as Record<string, number>)?.like_count ?? 0,
      created_at: t.created_at ?? "",
    }));

    return NextResponse.json({ platform: "x", status: "ok", results });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { platform: "x", status: "error", error: message, results: [] },
      { status: 500 }
    );
  }
}
