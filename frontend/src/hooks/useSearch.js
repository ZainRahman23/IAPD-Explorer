import { useState, useCallback } from "react";
import { searchFirms, searchIndividuals } from "../services/api";

export function useSearch() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchType, setSearchType] = useState("firm");

  const search = useCallback(
    async (query, page = 1) => {
      if (!query || query.trim().length < 2) return;

      setLoading(true);
      setError(null);

      try {
        const data =
          searchType === "firm"
            ? await searchFirms(query, page)
            : await searchIndividuals(query, page);

        setResults(data);
      } catch (err) {
        setError(err.message);
        setResults(null);
      } finally {
        setLoading(false);
      }
    },
    [searchType]
  );

  return { results, loading, error, search, searchType, setSearchType };
}
