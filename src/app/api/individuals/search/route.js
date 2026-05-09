import { NextResponse } from "next/server";
import { searchIndividuals } from "@/lib/secApi";
import { checkRateLimit } from "@/lib/rateLimit";

export async function GET(req) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(ip).allowed)
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  const { searchParams } = req.nextUrl;
  const q = searchParams.get("q");
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = Math.min(parseInt(searchParams.get("pageSize") || "20"), 50);

  if (!q || q.trim().length < 2)
    return NextResponse.json({ error: "Query must be at least 2 characters." }, { status: 400 });

  try {
    const raw = await searchIndividuals(q.trim(), { page, pageSize });
    const hits = raw.hits;
    let results = [], total = 0;

    if (Array.isArray(hits)) { results = hits; total = hits.length; }
    else if (hits && typeof hits === "object") {
      results = hits.hits || hits.results || hits.docs || [];
      total = hits.total ?? hits.totalHits ?? results.length;
    }

    return NextResponse.json({ results, total, errorCode: raw.errorCode, errorMessage: raw.errorMessage });
  } catch (err) {
    console.error("Individual search error:", err.message);
    return NextResponse.json({ error: "Failed to search individuals." }, { status: 500 });
  }
}
