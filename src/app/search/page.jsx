"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MapPin, ChevronRight, Building2 } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import { searchFirms } from "@/services/api";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!query || query.length < 2) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setFilter("all");

    searchFirms(query)
      .then(d => { if (!cancelled) setResults(d); })
      .catch(e => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [query]);

  function getItems() {
    if (!results) return [];
    if (Array.isArray(results)) return results;
    return results.hits || results.results || results.firms || results.response?.docs || [];
  }
  function getTotal() {
    if (!results) return 0;
    return results.totalHits ?? results.total ?? results.count ?? results.response?.numFound ?? getItems().length;
  }

  const allItems = getItems();
  const total = getTotal();

  const items = filter === "all" ? allItems : allItems.filter(item => {
    const s = item._source || item;
    const scope = (s.firm_ia_scope || s.firm_scope || "").toUpperCase();
    return filter === "active" ? scope === "ACTIVE" : scope !== "ACTIVE";
  });

  return (
    <div>
      <div style={{ marginBottom: "var(--space-xl)" }}>
        <SearchBar initialQuery={query} />
      </div>

      {loading && <div className="loading-container"><div className="spinner" /><div className="loading-text">Searching SEC records...</div></div>}
      {error && <div className="error-container"><h3>Search Error</h3><p>{error}</p></div>}

      {!loading && !error && results && (
        <div>
          <div className="results-header">
            <h2>Results for &quot;{query}&quot;</h2>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
              <span className="results-count">{total} result{total !== 1 ? "s" : ""}</span>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="results-filter"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          {items.length === 0
            ? <div className="empty-state"><h3>No results found</h3><p>{filter !== "all" ? "No firms match this filter." : "Try a different search term or CRD number."}</p></div>
            : <div className="results-list">{items.map((item, i) => <FirmCard key={i} firm={item} />)}</div>
          }
        </div>
      )}

      {!loading && !error && !results && <div className="empty-state"><h3>Enter a search query</h3><p>Search by firm name or CRD number.</p></div>}
    </div>
  );
}

function FirmCard({ firm }) {
  const s = firm._source || firm;
  const crd = s.firm_source_id || s.firm_crd_nb || s.crd || "";
  const name = s.firm_name || s.ia_firm_name || "Unknown Firm";
  const hasDisc = s.firm_disclosure_fl === "Y" || s.firm_ia_disclosure_fl === "Y";
  const scope = s.firm_ia_scope || s.firm_scope || "";

  let city = "", state = "";
  try {
    const addr = typeof s.firm_ia_address_details === "string" ? JSON.parse(s.firm_ia_address_details) : s.firm_ia_address_details;
    city = addr?.officeAddress?.city || "";
    state = addr?.officeAddress?.state || "";
  } catch {}
  const loc = [city, state].filter(Boolean).join(", ");

  return (
    <Link href={`/firm/${crd}`} className="result-card">
      <div className="result-card-header">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Building2 size={18} style={{ color: "var(--color-primary)" }} /><h3>{name}</h3></div>
        {crd && <span className="result-card-crd">CRD #{crd}</span>}
      </div>
      <div className="result-card-meta">
        {loc && <span><MapPin size={14} />{loc}</span>}
        {scope && <span style={{ color: scope === "ACTIVE" ? "var(--color-success)" : "var(--color-text-muted)" }}>{scope}</span>}
        {hasDisc && <span style={{ color: "var(--color-danger)" }}>Disclosures</span>}
        <span style={{ marginLeft: "auto", color: "var(--color-primary)" }}>View Details <ChevronRight size={14} /></span>
      </div>
    </Link>
  );
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={<div className="loading-container"><div className="spinner" /><div className="loading-text">Loading...</div></div>}>
      <SearchResults />
    </Suspense>
  );
}
