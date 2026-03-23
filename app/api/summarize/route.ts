import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const { results } = await request.json();

    if (!results || results.length === 0) {
      return NextResponse.json({
        summary: "No results found to summarize.",
        trends: [],
        sentiment: "neutral",
      });
    }

    const formattedResults = results
      .map(
        (r: { platform: string; title: string; body: string; author: string; score: number; created_at: string }) =>
          `[${r.platform.toUpperCase()}] ${r.title}\n${r.body ? r.body.slice(0, 300) : ""}\nAuthor: ${r.author} | Score: ${r.score} | Date: ${r.created_at}`
      )
      .join("\n\n---\n\n");

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are analyzing social media mentions of "Niels Provos IronCurtain" (a security/networking tool or project). Below are the recent mentions found across platforms.

Analyze these results and provide:
1. A concise summary paragraph (2-4 sentences) of what people are saying
2. 3-5 key trends or themes as bullet points
3. Overall sentiment: "positive", "negative", "neutral", or "mixed"

Respond in this exact JSON format:
{
  "summary": "...",
  "trends": ["...", "...", "..."],
  "sentiment": "..."
}

Results to analyze:
${formattedResults}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse JSON from Claude response");
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: message, summary: null, trends: [], sentiment: "unknown" },
      { status: 500 }
    );
  }
}
