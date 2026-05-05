import { Router } from "express";
import { searchIndividuals, getIndividualDetails } from "../services/secApi.js";

export const individualRoutes = Router();

individualRoutes.get("/search", async (req, res) => {
  try {
    const { q, page = 1, pageSize = 20 } = req.query;
    if (!q || q.trim().length < 2)
      return res.status(400).json({ error: "Query must be at least 2 characters." });

    const raw = await searchIndividuals(q.trim(), {
      page: parseInt(page),
      pageSize: Math.min(parseInt(pageSize), 50),
    });

    const hits = raw.hits;
    let results = [], total = 0;
    if (Array.isArray(hits)) { results = hits; total = hits.length; }
    else if (hits && typeof hits === "object") {
      results = hits.hits || hits.results || hits.docs || [];
      total = hits.total ?? hits.totalHits ?? results.length;
    }

    res.json({ results, total, errorCode: raw.errorCode, errorMessage: raw.errorMessage });
  } catch (err) {
    console.error("Individual search error:", err.message);
    res.status(err.response?.status || 500).json({ error: "Failed to search individuals." });
  }
});

individualRoutes.get("/:crd", async (req, res) => {
  try {
    const { crd } = req.params;
    if (!/^\d+$/.test(crd))
      return res.status(400).json({ error: "CRD must be numeric." });

    const data = await getIndividualDetails(crd);
    res.json({ individualCrd: crd, data, secLink: `https://adviserinfo.sec.gov/individual/summary/${crd}` });
  } catch (err) {
    console.error("Individual detail error:", err.message);
    res.status(err.response?.status || 500).json({ error: "Failed to retrieve individual details." });
  }
});
