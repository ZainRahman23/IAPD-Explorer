import axios from "axios";
import NodeCache from "node-cache";

const cache = new NodeCache({ stdTTL: 3600, checkperiod: 600 });

const client = axios.create({
  baseURL: "https://api.adviserinfo.sec.gov",
  timeout: 15000,
  headers: { Accept: "application/json", "User-Agent": "IAPD-Explorer/1.0" },
});

export async function searchFirms(query, { page = 1, pageSize = 12 } = {}) {
  const key = `firms:${query}:${page}:${pageSize}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const { data } = await client.get("/search/firm", {
    params: { query, hl: true, nrows: pageSize, start: (page - 1) * pageSize, r: 25, sort: "score+desc", wt: "json" },
  });
  cache.set(key, data);
  return data;
}

export async function getFirmDetails(crd) {
  const key = `firm:${crd}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const { data } = await client.get(`/search/firm/${crd}`, {
    params: { hl: true, nrows: 12, r: 25, sort: "score+desc", wt: "json" },
  });
  const result = { raw: data, crdNumber: crd };
  cache.set(key, result);
  return result;
}

export async function searchIndividuals(query, { page = 1, pageSize = 12 } = {}) {
  const key = `ind:${query}:${page}:${pageSize}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const { data } = await client.get("/search/individual", {
    params: {
      query, filter: "active,true,prev=true,bar=true,broker=true,ia=true,brokeria=true",
      includePrevious: true, hl: true, nrows: pageSize, start: (page - 1) * pageSize,
      r: 25, sort: "score+desc", wt: "json",
    },
  });
  cache.set(key, data);
  return data;
}

export async function getIndividualDetails(crd) {
  const key = `indv:${crd}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const { data } = await client.get(`/IAPD/Content/GetIndividualSummary/${crd}`);
  cache.set(key, data);
  return data;
}
