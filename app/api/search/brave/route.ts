import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.BRAVE_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      platform: "brave",
      status: "unconfigured",
      results: [],
      setupInstructions: {
        title: "Connect Brave Search API",
        steps: [
          "Go to https://api.search.brave.com and sign in.",
          "Create a subscription and copy your API key.",
          "Add it to your .env.local file: BRAVE_API_KEY=your_key_here",
          "Restart the dev server.",
        ],
      },
    });
  }

  try {
    const params = new URLSearchParams({
      q: "niels provos ironcurtain",
      count: "20",
      search_lang: "en",
    });

    const res = await fetch(`https://api.search.brave.com/res/v1/web/search?${params}`, {
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip",
        "X-Subscription-Token": apiKey,
      },
    });

    if (!res.ok) {
      throw new Error(`Brave API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const webResults = data.web?.results ?? [];

    const results = webResults.map((r: Record<string, unknown>, i: number) => ({
      id: `brave-${i}`,
      platform: "brave",
      title: String(r.title ?? ""),
      body: String(r.description ?? ""),
      author: String(r.profile ? (r.profile as Record<string, unknown>).name ?? "" : new URL(String(r.url)).hostname),
      url: String(r.url ?? ""),
      score: 0,
      created_at: String(r.age ?? ""),
    }));

    return NextResponse.json({ platform: "brave", status: "ok", results });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { platform: "brave", status: "error", error: message, results: [] },
      { status: 500 }
    );
  }
}
