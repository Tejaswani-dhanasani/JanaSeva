import localSchemes from "../data/schemes.json";

const USE_API = false; // change to true when the backend is ready
const BASE = process.env.REACT_APP_API_URL || ""; // use "proxy" in package.json for localhost:5000

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function fetchSchemes({ search = "", category = "" } = {}) {
  if (USE_API) {
    return get(`/api/schemes?${new URLSearchParams({ search, category })}`);
  }
  const s = search.trim().toLowerCase();
  return localSchemes.filter(
    (x) =>
      (!category || x.category === category) &&
      (!s || `${x.name} ${x.description} ${x.benefit}`.toLowerCase().includes(s))
  );
}

export async function fetchScheme(id) {
  if (USE_API) return get(`/api/schemes/${id}`);
  const found = localSchemes.find((x) => x._id === id);
  if (!found) throw new Error("Not found");
  return found;
}

function checkLocal({ income, category }) {
  return localSchemes.map((s) => {
    const reasons = [];
    if (s.maxIncome != null && income > s.maxIncome)
      reasons.push(`Yearly income is above the limit of ₹${s.maxIncome.toLocaleString("en-IN")}.`);
    if (s.categories?.length && !s.categories.includes(category))
      reasons.push(`This scheme is meant for: ${s.categories.join(", ")}.`);
    return { schemeId: s._id, name: s.name, eligible: reasons.length === 0, reasons };
  });
}

export async function checkEligibility(body) {
  if (USE_API) {
    const res = await fetch(`${BASE}/api/eligibility`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return res.json();
  }
  return checkLocal(body);
}