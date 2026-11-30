// Refreshes data/threats.json for the hero "Global threat watch" panel.
// Sources (public, no key): SANS ISC DShield (top attacking source IPs of the day and their
// network's country, Infocon level) and CISA Known Exploited Vulnerabilities (latest entries).
// Run by .github/workflows/threats.yml; also runnable locally with Node 20+.
import { readFile, writeFile } from "node:fs/promises";

const UA = "durendal-labs-site/1.0 (threat map; github action)";
const TOP = 50;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

const centroids = JSON.parse(await readFile(new URL("../data/country-centroids.json", import.meta.url), "utf8"));

// 1. Top attacking source IPs reported to DShield today, grouped by the country of their network.
const top = await get(`https://isc.sans.edu/api/topips/records/${TOP}?json`);
const byCountry = new Map();
let located = 0, totalReports = 0;
for (const row of top) {
  const reports = Number(row.reports) || 0;
  totalReports += reports;
  try {
    const info = await get(`https://isc.sans.edu/api/ip/${encodeURIComponent(row.source)}?json`);
    const cc = info?.ip?.ascountry;
    if (cc && centroids[cc]) {
      const c = byCountry.get(cc) || { code: cc, name: centroids[cc][2], lat: centroids[cc][0], lon: centroids[cc][1], sources: 0, reports: 0 };
      c.sources += 1;
      c.reports += reports;
      byCountry.set(cc, c);
      located += 1;
    }
  } catch (e) {
    console.warn("lookup failed:", e.message);
  }
  await sleep(400); // stay gentle with a free community API
}
const countries = [...byCountry.values()].sort((a, b) => b.reports - a.reports);
countries.forEach((c) => { c.share = totalReports ? +(c.reports / totalReports).toFixed(4) : 0; });

// 2. Internet Infocon level.
let infocon = "unknown";
try { infocon = (await get("https://isc.sans.edu/api/infocon?json")).status || "unknown"; } catch (e) { console.warn(e.message); }

// 3. Latest vulnerabilities CISA confirms are exploited in the wild.
const kev = await get("https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json");
const latest = [...kev.vulnerabilities]
  .sort((a, b) => (b.dateAdded + b.cveID).localeCompare(a.dateAdded + a.cveID))
  .slice(0, 5)
  .map((v) => ({ cve: v.cveID, vendor: v.vendorProject, product: v.product, added: v.dateAdded }));

const out = {
  generatedAt: new Date().toISOString(),
  attackSources: { window: "today", sampled: top.length, located, countries },
  infocon,
  exploited: { catalogCount: kev.count, latest },
  sources: ["SANS ISC DShield", "CISA KEV"],
};
await writeFile(new URL("../data/threats.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log(`countries: ${countries.length}, located ${located}/${top.length}, infocon ${infocon}, kev latest ${latest[0]?.cve}`);
