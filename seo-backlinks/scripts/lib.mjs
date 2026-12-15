// Shared helpers: file loading, CSV parsing, column normalization. No dependencies.
import { readFileSync } from "node:fs";
import { extname } from "node:path";

// ---------- decoding + CSV ----------
export function readText(path) {
  const buf = readFileSync(path);
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.subarray(2).toString("utf16le"); // Ahrefs UTF-16 exports
  if (buf[0] === 0xfe && buf[1] === 0xff) return Buffer.from(buf.subarray(2)).swap16().toString("utf16le");
  const s = buf.toString("utf8");
  return s.charCodeAt(0) === 0xfeff ? s.slice(1) : s;
}

export function parseCSV(text) {
  const firstLine = text.slice(0, text.indexOf("\n") >>> 0 || text.length);
  const delim = ["\t", ";", ","].map((d) => [d, firstLine.split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += ch;
    } else if (ch === '"' && field === "") q = true;
    else if (ch === delim) { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c !== "")) rows.push(row);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

export function loadRecords(path) {
  const text = readText(path);
  const ext = extname(path).toLowerCase();
  if (ext === ".json") {
    const data = JSON.parse(text);
    const arr = Array.isArray(data) ? data : data.items || data.links || data.backlinks || data.result || [];
    return arr.map((o) => (typeof o === "string" ? { source_url: o } : o));
  }
  if (ext === ".txt") return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((u) => ({ source_url: u }));
  return parseCSV(text);
}

// ---------- normalization ----------
const ALIASES = {
  source_url: ["source_url", "url_from", "referring page url", "referring page", "source url", "sourceurl", "source", "linking page", "from url", "page url from"],
  source_domain: ["domain_from", "referring domain", "source domain", "domain", "site", "linking domain", "linking site"],
  target_url: ["target_url", "url_to", "target url", "targeturl", "link url", "target", "to url", "target page"],
  anchor: ["anchor", "anchor text", "anchortext", "link anchor"],
  nofollow: ["nofollow", "is nofollow", "flagnofollow", "dofollow", "link type", "rel", "follow", "attributes"],
  authority: ["domain_from_rank", "domain rating", "dr", "domain authority", "da", "authority score", "page ascore", "source ascore", "trustflow", "sourcetrustflow", "domain rank", "domain_rank", "rank", "ur", "url rating"],
  outbound: ["external links", "external links count", "outbound links", "sourceoutboundlinks", "links_count", "page_from_external_links"],
  first_seen: ["first_seen", "first seen", "firstindexeddate", "first indexed", "first_found", "date found"],
  lost: ["lost", "lost link", "lost date", "date lost", "is_lost", "lastseen_lost"],
  spam_score: ["spam score", "spam_score", "backlink_spam_score", "domain_from_spam_score"],
  last_seen: ["last_seen", "last seen", "lastseendate", "last visited", "last checked"],
  country: ["country", "page_from_country", "domain country"],
  language: ["language", "lang", "page_from_language", "page language"],
  links_count: ["linking pages", "links", "backlinks", "links to target", "number of links"],
};

const norm = (k) => k.toLowerCase().replace(/[_\s]+/g, " ").trim();

export function detectColumns(sample) {
  const keys = Object.keys(sample || {});
  const map = {};
  for (const [field, names] of Object.entries(ALIASES)) {
    for (const name of names.map(norm)) { // aliases are in priority order
      const hit = keys.find((k) => norm(k) === name);
      if (hit) { map[field] = hit; break; }
    }
  }
  return map;
}

export function hostOf(u) {
  if (!u) return "";
  try { return new URL(/^[a-z]+:\/\//i.test(u) ? u : `http://${u}`).hostname.toLowerCase().replace(/^www\./, ""); }
  catch { return String(u).toLowerCase().replace(/^www\./, "").split("/")[0]; }
}

// Registrable domain approximation (handles common 2-part public suffixes).
const SECOND_LEVEL = new Set(["co.uk", "org.uk", "ac.uk", "gov.uk", "com.au", "net.au", "org.au", "co.nz", "co.jp", "com.br", "com.bd", "co.in", "co.za", "com.mx", "com.tr", "com.sg", "com.my", "com.pk", "com.ar"]);
export function rootDomain(host) {
  const parts = host.split(".");
  if (parts.length <= 2) return host;
  const last2 = parts.slice(-2).join(".");
  return SECOND_LEVEL.has(last2) ? parts.slice(-3).join(".") : last2;
}

function toBool(v, col) {
  const s = String(v ?? "").toLowerCase().trim();
  if (!s) return null;
  if (/^(dofollow|follow)$/.test(norm(col || ""))) return !/^(true|1|yes|y)$/.test(s); // column says "is follow"
  if (/nofollow|ugc|sponsored/.test(s)) return true;
  if (/^(true|1|yes|y)$/.test(s)) return true;
  if (/^(false|0|no|n|dofollow|follow)$/.test(s)) return false;
  return null;
}

function toDate(v) {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d) ? null : d;
}

export function normalize(records) {
  if (!records.length) return { links: [], columns: {} };
  const cols = detectColumns(records[0]);
  const links = records.map((r) => {
    const g = (f) => (cols[f] ? r[cols[f]] : r[f]);
    const source_url = g("source_url") || "";
    const source_host = hostOf(source_url || g("source_domain"));
    const lostRaw = g("lost");
    const lostBool = toBool(lostRaw);
    return {
      source_url,
      source_host,
      source_domain: rootDomain(source_host),
      target_url: g("target_url") || "",
      anchor: (g("anchor") ?? "").toString(),
      nofollow: cols.nofollow ? toBool(g("nofollow"), cols.nofollow) : null,
      authority: g("authority") !== undefined && g("authority") !== "" ? Number(g("authority")) : null,
      spam_score: g("spam_score") !== undefined && g("spam_score") !== "" ? parseFloat(g("spam_score")) : null,
      outbound: g("outbound") !== undefined && g("outbound") !== "" ? Number(g("outbound")) : null,
      first_seen: toDate(g("first_seen")),
      lost: lostBool ?? (toDate(lostRaw) ? true : false),
      country: (g("country") || "").toString().toLowerCase(),
      language: (g("language") || "").toString().toLowerCase(),
      links_count: g("links_count") ? Number(String(g("links_count")).replace(/[^\d.]/g, "")) || 1 : 1,
    };
  }).filter((l) => l.source_host);
  // DataForSEO ranks are 0–1000; bring every authority metric to 0–100.
  const maxAuth = Math.max(0, ...links.map((l) => (isNaN(l.authority) ? 0 : l.authority ?? 0)));
  if (maxAuth > 100) for (const l of links) if (l.authority !== null) l.authority = Math.round(l.authority / 10);
  return { links, columns: cols };
}

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) { out._.push(a); continue; }
    const [k, v] = a.slice(2).split("=");
    const val = v ?? (argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true);
    if (out[k] === undefined) out[k] = val;
    else out[k] = [].concat(out[k], val);
  }
  return out;
}

export const list = (v) => (v === undefined || v === true ? [] : [].concat(v).flatMap((s) => String(s).split(",")).map((s) => s.trim().toLowerCase()).filter(Boolean));
