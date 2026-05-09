import { NextResponse } from "next/server";
import { searchFirms, getFirmDetails } from "@/lib/secApi";
import { checkRateLimit } from "@/lib/rateLimit";
import { buildDataPoints } from "@/lib/firmDataPoints";
import { FORM_ADV_DATA } from "@/lib/formAdvData";

export async function GET(req, { params }) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (!checkRateLimit(ip).allowed)
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  const { crd } = params;
  if (!/^\d+$/.test(crd))
    return NextResponse.json({ error: "CRD must be numeric." }, { status: 400 });

  try {
    const { raw } = await getFirmDetails(crd);

    // extract firm from hits
    let firmData = null;
    const hits = raw?.hits;
    if (Array.isArray(hits) && hits.length > 0) {
      firmData = hits[0]?._source || hits[0];
    } else if (hits && typeof hits === "object") {
      const arr = hits.hits || hits.results || hits.docs || [];
      firmData = arr[0]?._source || arr[0] || null;
    }
    if (!firmData && raw?.results?.length)
      firmData = raw.results[0]?._source || raw.results[0];

    if (!firmData) return NextResponse.json({ error: "Firm not found." }, { status: 404 });

    // parse iacontent JSON
    let ia = {};
    if (firmData.iacontent) {
      try {
        ia = typeof firmData.iacontent === "string"
          ? JSON.parse(firmData.iacontent) : firmData.iacontent;
      } catch {}
    }

    const basic = ia.basicInformation || {};
    const officeAddr = (ia.iaFirmAddressDetails || {}).officeAddress || {};
    const regStatus = ia.registrationStatus || [];
    const brochures = ia.brochures || {};
    const scopeFlags = ia.orgScopeStatusFlags || {};

    // disclosures from search
    let disc = { hasDisclosures: false, iaDisclosure: false, bdDisclosure: false };
    try {
      const sr = await searchFirms(crd, { page: 1, pageSize: 1 });
      const sh = sr.hits;
      let si = null;
      if (Array.isArray(sh) && sh.length > 0) si = sh[0]._source || sh[0];
      else if (sh?.hits?.length > 0) si = sh.hits[0]._source || sh.hits[0];
      if (si) {
        disc.hasDisclosures = si.firm_disclosure_fl === "Y" || si.firm_ia_disclosure_fl === "Y";
        disc.iaDisclosure = si.firm_ia_disclosure_fl === "Y";
        disc.bdDisclosure = si.firm_disclosure_fl === "Y";
      }
    } catch {}

    // merge Form ADV filing data if available
    const advData = FORM_ADV_DATA[crd];
    if (advData) {
      if (advData.aum != null) basic.assetsUnderManagement = advData.aum;
      if (advData.employees != null) basic.numberOfEmployees = advData.employees;
    }

    const keyDataPoints = buildDataPoints(basic, officeAddr, regStatus, brochures, scopeFlags, crd, disc);

    const categories = {
      basics: { label: "Firm Overview", order: 1 },
      size:   { label: "Firm Size & Capacity", order: 2 },
      fees:   { label: "Fees & Compensation", order: 3 },
      risk:   { label: "Risk & Compliance", order: 4 },
      fit:    { label: "Services & Fit", order: 5 },
    };

    const grouped = {};
    for (const [id, meta] of Object.entries(categories)) {
      grouped[id] = { ...meta, dataPoints: keyDataPoints.filter(dp => dp.category === id) };
    }

    return NextResponse.json({
      crdNumber: crd,
      firmName: basic.firmName || basic.legalName || "Unknown Firm",
      legalName: basic.legalName || null,
      rawSummary: ia,
      keyDataPoints,
      groupedDataPoints: grouped,
      categories,
      secLink: `https://adviserinfo.sec.gov/firm/summary/${crd}`,
    });
  } catch (err) {
    console.error("Firm detail error:", err.message);
    return NextResponse.json({ error: "Failed to retrieve firm details." }, { status: 500 });
  }
}
