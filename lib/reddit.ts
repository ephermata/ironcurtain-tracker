export interface RedditResult {
  id: string;
  platform: "reddit";
  title: string;
  body: string;
  author: string;
  url: string;
  subreddit: string;
  score: number;
  created_at: string;
  type: "post" | "comment";
}

async function getAccessToken(): Promise<string> {
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET must be set");
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "ironcurtain-tracker/1.0",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    throw new Error(`Reddit auth failed: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  return data.access_token as string;
}

export async function searchReddit(query: string): Promise<RedditResult[]> {
  const token = await getAccessToken();

  const params = new URLSearchParams({
    q: query,
    sort: "new",
    limit: "25",
    type: "link,comment",
  });

  const res = await fetch(`https://oauth.reddit.com/search?${params}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": "ironcurtain-tracker/1.0",
    },
  });

  if (!res.ok) {
    throw new Error(`Reddit search failed: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const results: RedditResult[] = [];

  for (const child of data.data?.children ?? []) {
    const d = child.data;
    results.push({
      id: d.id,
      platform: "reddit",
      title: d.title ?? d.body?.slice(0, 80) ?? "(comment)",
      body: d.selftext ?? d.body ?? "",
      author: d.author ?? "[deleted]",
      url: `https://reddit.com${d.permalink}`,
      subreddit: d.subreddit ?? "",
      score: d.score ?? 0,
      created_at: new Date((d.created_utc ?? 0) * 1000).toISOString(),
      type: d.title ? "post" : "comment",
    });
  }

  return results;
}
