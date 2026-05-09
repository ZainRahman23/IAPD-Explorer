const API_BASE = "/api";

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export async function searchFirms(query, page = 1) {
  return fetchJSON(
    `${API_BASE}/firms/search?q=${encodeURIComponent(query)}&page=${page}`
  );
}

export async function getFirmDetail(crd) {
  return fetchJSON(`${API_BASE}/firms/${crd}`);
}

export async function searchIndividuals(query, page = 1) {
  return fetchJSON(
    `${API_BASE}/individuals/search?q=${encodeURIComponent(query)}&page=${page}`
  );
}

export async function getIndividualDetail(crd) {
  return fetchJSON(`${API_BASE}/individuals/${crd}`);
}
