import { NextResponse } from "next/server";

export async function GET() {
  const accessToken = process.env.THREADS_ACCESS_TOKEN;

  if (!accessToken) {
    return NextResponse.json({
      platform: "threads",
      status: "unconfigured",
      results: [],
      setupInstructions: {
        title: "Connect Threads (Meta) API",
        steps: [
          "Go to https://developers.facebook.com and log in.",
          "Create a new app and add the 'Threads API' product.",
          "Complete Meta's app review for Threads access.",
          "Generate a long-lived access token via the Graph API Explorer.",
          "Add it to your .env.local file: THREADS_ACCESS_TOKEN=your_token_here",
          "Restart the dev server.",
        ],
        note: "Threads API requires Meta app review before use in production.",
      },
    });
  }

  // Live Threads search (when configured)
  try {
    const params = new URLSearchParams({
      q: "niels provos ironcurtain",
      fields: "id,text,username,timestamp,like_count",
      limit: "25",
    });

    const res = await fetch(
      `https://graph.threads.net/v1.0/threads/search?${params}&access_token=${accessToken}`
    );

    if (!res.ok) {
      throw new Error(`Threads API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const results = (data.data ?? []).map((t: Record<string, unknown>) => ({
      id: t.id,
      platform: "threads",
      title: String(t.text ?? "").slice(0, 100),
      body: String(t.text ?? ""),
      author: String(t.username ?? ""),
      url: `https://www.threads.net/@${t.username}/post/${t.id}`,
      score: (t.like_count as number) ?? 0,
      created_at: t.timestamp ?? "",
    }));

    return NextResponse.json({ platform: "threads", status: "ok", results });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { platform: "threads", status: "error", error: message, results: [] },
      { status: 500 }
    );
  }
}
