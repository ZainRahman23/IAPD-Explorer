import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

export default function SearchBar({
  initialQuery = "",
  initialType = "firm",
  compact = false,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [searchType, setSearchType] = useState(initialType);
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}&type=${searchType}`);
  }

  return (
    <div className="search-container">
      <form onSubmit={handleSubmit}>
        <div className="search-bar">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              searchType === "firm"
                ? "Search by firm name or CRD number..."
                : "Search by adviser name..."
            }
            aria-label="Search investment advisers"
          />
          <button type="submit" className="search-btn" disabled={query.trim().length < 2}>
            <Search size={16} />
            <span>Search</span>
          </button>
        </div>
      </form>
      <div className="search-tabs">
        <button
          className={`search-tab ${searchType === "firm" ? "active" : ""}`}
          onClick={() => setSearchType("firm")}
        >
          Firms
        </button>
        <button
          className={`search-tab ${searchType === "individual" ? "active" : ""}`}
          onClick={() => setSearchType("individual")}
        >
          Individuals
        </button>
      </div>
    </div>
  );
}
