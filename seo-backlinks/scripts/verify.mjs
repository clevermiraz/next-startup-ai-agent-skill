#!/usr/bin/env node
// Verify that known backlinks still exist on their source pages.
//
// node verify.mjs --target example.com --links links.csv|json|txt [--head-only] [--json] [--out results.json]
//   --links    any export analyze.mjs reads (needs a source URL column), or a .txt with one URL per line
//   --head-only  only check that the source page is reachable (fast, no link parsing)
//   --concurrency 4   hosts checked in parallel (requests to one host are 1s apart)
//
// Statuses: verified · link_removed · unverifiable_js · lost · server_error · exists · moved · error
// Never report unverifiable_js, server_error or error as "lost".

import { writeFileSync } from "node:fs";
import { loadRecords, normalize, parseArgs, hostOf } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.target || !args.links) {
  console.error("Usage: node verify.mjs --target example.com --links links.csv [--head-only] [--json] [--out results.json]");
  process.exit(1);
}
const target = hostOf(args.target);
const headOnly = Boolean(args["head-only"]);
const concurrency = Number(args.concurrency) || 4;
const UA = "Mozilla/5.0 (compatible; BacklinkVerifier/1.0)";
const TIMEOUT = 15000;
const JS_HOSTS = /(^|\.)(twitter\.com|x\.com|facebook\.com|instagram\.com|linkedin\.com|tiktok\.com|threads\.net|pinterest\.com|medium\.com|youtube\.com)$/;

const { links } = normalize(loadRecords(args.links));
const urls = [...new Set(links.map((l) => l.source_url).filter((u) => /^https?:\/\//i.test(u)))];
if (!urls.length) { console.error("No source URLs (http/https) found in --links file."); process.exit(1); }

const isTarget = (h) => h === target || h.endsWith(`.${target}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sameish = (a, b) => {
  const strip = (u) => { const x = new URL(u); return `${x.hostname.replace(/^www\./, "")}${x.pathname.replace(/\/$/, "")}${x.search}`; };
  try { return strip(a) === strip(b); } catch { return false; }
};

async function check(url) {
  const base = { source_url: url, status: "error", redirect_url: null, http_status: null, rel_attributes: null, anchor: null, page_nofollow: false, error: null };
  try {
    if (headOnly) {
      let current = url;
      for (let hop = 0; hop < 6; hop++) {
        let res = await fetch(current, { method: "HEAD", redirect: "manual", headers: { "user-agent": UA }, signal: AbortSignal.timeout(TIMEOUT) });
        if (res.status === 405 || res.status === 501) res = await fetch(current, { method: "GET", redirect: "manual", headers: { "user-agent": UA }, signal: AbortSignal.timeout(TIMEOUT) });
        base.http_status = res.status;
        if (res.status >= 300 && res.status < 400 && res.headers.get("location")) { current = new URL(res.headers.get("location"), current).href; continue; }
        if (current !== url) base.redirect_url = current;
        return classifyStatus(res.status, base, () => ({ ...base, status: current !== url && !sameish(current, url) ? "moved" : "exists" }));
      }
      return { ...base, error: "too many redirects" };
    }
    const res = await fetch(url, { redirect: "follow", headers: { "user-agent": UA, accept: "text/html,*/*" }, signal: AbortSignal.timeout(TIMEOUT) });
    base.http_status = res.status;
    if (res.redirected) base.redirect_url = res.url;
    return classifyStatus(res.status, base, async () => {
      const html = (await res.text()).slice(0, 3_000_000);
      const xr = (res.headers.get("x-robots-tag") || "").toLowerCase();
      const page_nofollow = xr.includes("nofollow") || metaTags(html).some((m) => /^(robots|googlebot)$/i.test(attr(m, "name") || "") && /nofollow|none/i.test(attr(m, "content") || ""));
      const found = anchors(html, res.url || url).filter((a) => isTarget(a.host));
      if (found.length) {
        const a = found.find((x) => !/nofollow|ugc|sponsored/.test(x.rel)) || found[0];
        const rel = a.rel ? a.rel.split(/\s+/).filter(Boolean) : ["follow"];
        return { ...base, status: "verified", rel_attributes: rel, anchor: a.text, page_nofollow, followed: !page_nofollow && !rel.some((r) => /nofollow|ugc|sponsored/.test(r)) };
      }
      const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi, " ").replace(/\s+/g, " ").trim();
      const spa = /id=["'](root|__next|app|__nuxt)["']/.test(html) && text.length < 800;
      if (spa || JS_HOSTS.test(hostOf(res.url || url))) return { ...base, status: "unverifiable_js", page_nofollow };
      return { ...base, status: "link_removed", page_nofollow };
    });
  } catch (e) {
    return { ...base, error: e.name === "TimeoutError" ? "timeout" : e.message };
  }
}

function classifyStatus(code, base, ok) {
  if (code === 404 || code === 410) return { ...base, status: "lost" };
  if (code >= 500) return { ...base, status: "server_error" };
  if (code === 401 || code === 403 || code === 429) return { ...base, status: "error", error: `HTTP ${code}: host refused the checker` };
  if (code >= 400) return { ...base, status: "error", error: `HTTP ${code}` };
  return ok();
}

function metaTags(html) { return html.match(/<meta\b[^>]*>/gi) || []; }
function attr(tag, name) { const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i")); return m ? (m[1] ?? m[2] ?? m[3]) : null; }
function anchors(html, pageUrl) {
  const out = [];
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = attr(m[1], "href");
    if (!href || /^(#|javascript:|mailto:|tel:)/i.test(href)) continue;
    let host;
    try { host = new URL(href.replace(/&amp;/g, "&"), pageUrl).hostname.toLowerCase().replace(/^www\./, ""); } catch { continue; }
    const text = m[2].replace(/<img\b[^>]*alt=["']([^"']*)["'][^>]*>/gi, "$1").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
    out.push({ host, rel: (attr(m[1], "rel") || "").toLowerCase(), text });
  }
  return out;
}

// Polite crawl: one queue per host, 1s between requests to the same host.
const queues = new Map();
for (const u of urls) { const h = hostOf(u); if (!queues.has(h)) queues.set(h, []); queues.get(h).push(u); }
const hostList = [...queues.keys()];
const results = [];
let done = 0;
async function worker() {
  while (hostList.length) {
    const h = hostList.shift();
    for (const [i, u] of queues.get(h).entries()) {
      if (i) await sleep(1000);
      results.push(await check(u));
      if (!args.json && process.stderr.isTTY) process.stderr.write(`\r  checked ${++done}/${urls.length}`);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, hostList.length) }, worker));
if (!args.json && process.stderr.isTTY) process.stderr.write("\n");

const summary = {};
for (const r of results) summary[r.status] = (summary[r.status] || 0) + 1;
const payload = { target, checked: results.length, head_only: headOnly, summary, results };
if (args.out && args.out !== true) writeFileSync(args.out, JSON.stringify(payload, null, 2));
if (args.json) { console.log(JSON.stringify(payload, null, 2)); process.exit(0); }

const order = ["verified", "exists", "moved", "link_removed", "unverifiable_js", "lost", "server_error", "error"];
console.log(`# Link verification: ${target}  (${results.length} source pages${headOnly ? ", head-only" : ""})\n`);
console.log(order.filter((s) => summary[s]).map((s) => `- ${s}: ${summary[s]}`).join("\n"));
for (const s of order.filter((x) => summary[x] && x !== "verified" && x !== "exists")) {
  console.log(`\n## ${s}`);
  for (const r of results.filter((x) => x.status === s)) console.log(`- ${r.source_url}${r.redirect_url ? ` → ${r.redirect_url}` : ""}${r.error ? ` (${r.error})` : ""}`);
}
const nf = results.filter((r) => r.status === "verified" && !r.followed);
if (nf.length) console.log(`\n## verified but nofollow (${nf.length})\n` + nf.map((r) => `- ${r.source_url} [${r.page_nofollow ? "page nofollow" : r.rel_attributes.join(" ")}]`).join("\n"));
console.log("\n_unverifiable_js / server_error / error are 'could not confirm', not lost. Recheck later or in a browser._");
