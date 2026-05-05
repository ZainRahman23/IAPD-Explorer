import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { MapPin, ChevronRight, Building2, User } from "lucide-react";
import SearchBar from "../components/SearchBar";
import { searchFirms, searchIndividuals } from "../services/api";

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const type = searchParams.get("type") || "firm";
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!query || query.length < 2) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const fn = type === "firm" ? searchFirms : searchIndividuals;
    fn(query)
      .then(d => { if (!cancelled) setResults(d); })
      .catch(e => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [query, type]);

  function getItems() {
    if (!results) return [];
    if (Array.isArray(results)) return results;
    return results.hits || results.results || results.firms || results.individuals || results.response?.docs || [];
  }
  function getTotal() {
    if (!results) return 0;
    return results.totalHits ?? results.total ?? results.count ?? results.response?.numFound ?? getItems().length;
  }

  const items = getItems();
  const total = getTotal();

  return (
    <div>
      <div style={{ marginBottom: "var(--space-xl)" }}>
        <SearchBar initialQuery={query} initialType={type} />
      </div>

      {loading && <div className="loading-container"><div className="spinner" /><div className="loading-text">Searching SEC records...</div></div>}
      {error && <div className="error-container"><h3>Search Error</h3><p>{error}</p></div>}

      {!loading && !error && results && (
        <div>
          <div className="results-header">
            <h2>Results for "{query}"</h2>
            <span className="results-count">{total} result{total !== 1 ? "s" : ""}</span>
          </div>
          {items.length === 0
            ? <div className="empty-state"><h3>No results found</h3><p>Try a different search term or CRD number.</p></div>
            : <div className="results-list">{items.map((item, i) => type === "firm" ? <FirmCard key={i} firm={item} /> : <IndividualCard key={i} individual={item} />)}</div>
          }
        </div>
      )}

      {!loading && !error && !results && <div className="empty-state"><h3>Enter a search query</h3><p>Search by firm name, adviser name, or CRD number.</p></div>}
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
    <Link to={`/firm/${crd}`} className="result-card">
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

function IndividualCard({ individual }) {
  const s = individual._source || individual;
  const name = [s.ind_firstname || s.firstNm || "", s.ind_middlename || s.midNm || "", s.ind_lastname || s.lastNm || ""].filter(Boolean).join(" ") || "Unknown";
  const crd = s.ind_source_id || s.indvlPK || "";
  const employer = s.ind_current_employer || s.currentEmployer || "";

  return (
    <div className="result-card" style={{ cursor: "default" }}>
      <div className="result-card-header">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}><User size={18} style={{ color: "var(--color-primary)" }} /><h3>{name}</h3></div>
        {crd && <span className="result-card-crd">CRD #{crd}</span>}
      </div>
      <div className="result-card-meta">
        {employer && <span><Building2 size={14} />{employer}</span>}
        <span style={{ marginLeft: "auto" }}>
          <a href={`https://adviserinfo.sec.gov/individual/summary/${crd}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--color-primary)", display: "flex", alignItems: "center", gap: 4 }}>
            View on SEC <ChevronRight size={14} />
          </a>
        </span>
      </div>
    </div>
  );
}
