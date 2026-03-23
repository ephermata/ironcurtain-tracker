import { NextResponse } from "next/server";
import { searchReddit } from "@/lib/reddit";

export async function GET() {
  try {
    const results = await searchReddit("niels provos ironcurtain");
    return NextResponse.json({ platform: "reddit", status: "ok", results });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { platform: "reddit", status: "error", error: message, results: [] },
      { status: 500 }
    );
  }
}
