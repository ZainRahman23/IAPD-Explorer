import { NextResponse } from "next/server";
import { getIndividualDetails } from "@/lib/secApi";
import { checkRateLimit } from "@/lib/rateLimit";

export async function GET(req, { params }) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(ip).allowed)
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  const { crd } = params;
  if (!/^\d+$/.test(crd))
    return NextResponse.json({ error: "CRD must be numeric." }, { status: 400 });

  try {
    const data = await getIndividualDetails(crd);
    return NextResponse.json({ individualCrd: crd, data, secLink: `https://adviserinfo.sec.gov/individual/summary/${crd}` });
  } catch (err) {
    console.error("Individual detail error:", err.message);
    return NextResponse.json({ error: "Failed to retrieve individual details." }, { status: 500 });
  }
}
