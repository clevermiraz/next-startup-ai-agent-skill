#!/usr/bin/env node
// Backlink profile analyzer. Works on exports from Ahrefs, Semrush, Moz, Majestic,
// Google Search Console, Bing Webmaster, DataForSEO (JSON) or any CSV with a source URL column.
//
// node analyze.mjs <export.csv|json> --target example.com [options]
//   --source ahrefs|semrush|moz|majestic|dataforseo|gsc|bing|manual   confidence of the data (default: manual)
//   --brand "ranklit,rank lit"     brand terms for anchor classification (default: from target domain)
//   --keywords "seo tool,rank tracker"   money keywords → exact/partial-match detection
//   --market en | --market us      expected language or country for geo relevance
//   --gap competitor.csv           competitor export (repeatable) → link opportunities
//   --disavow out.txt              write high-risk domains in Google disavow format
//   --json                         machine-readable output
//
// Rule: never prints a numeric health score unless at least 4 of 7 factors were measured.

import { writeFileSync } from "node:fs";
import { loadRecords, normalize, parseArgs, list, hostOf, rootDomain } from "./lib.mjs";

const args = parseArgs(process.argv.slice(2));
const file = args._[0];
if (!file || !args.target) {
  console.error("Usage: node analyze.mjs <export.csv|json> --target example.com [--source ahrefs] [--brand x] [--keywords a,b] [--market en] [--gap comp.csv] [--disavow out.txt] [--json]");
  process.exit(1);
}

const CONFIDENCE = { dataforseo: 1, ahrefs: 1, semrush: 1, moz: 1, majestic: 1, gsc: 0.8, bing: 0.7, manual: 0.6 };
const sourceName = String(args.source || "manual").toLowerCase();
const confidence = CONFIDENCE[sourceName] ?? 0.6;
const target = rootDomain(hostOf(args.target));
const brand = list(args.brand).length ? list(args.brand) : [target.split(".")[0]];
const keywords = list(args.keywords);
const market = args.market && args.market !== true ? String(args.market).toLowerCase() : null;

const { links: allLinks, columns } = normalize(loadRecords(file));
const links = allLinks.filter((l) => l.source_domain !== target); // drop self-links
const live = links.filter((l) => !l.lost);
const lost = links.filter((l) => l.lost);
const has = (f) => Boolean(columns[f]) || links.some((l) => l[f] !== null && l[f] !== "" && l[f] !== undefined && !(f === "nofollow" && l[f] === null));
const domainOnly = !columns.source_url && Boolean(columns.source_domain);

// ---------- 1. Profile overview ----------
const byDomain = new Map();
for (const l of live) {
  const d = byDomain.get(l.source_domain) || { domain: l.source_domain, links: 0, anchors: new Map(), follow: 0, nofollow: 0, authority: null, outbound: null, spam: null, first_seen: null, targets: new Set(), country: l.country, language: l.language };
  d.links += l.links_count;
  if (l.anchor) d.anchors.set(l.anchor.toLowerCase(), (d.anchors.get(l.anchor.toLowerCase()) || 0) + 1);
  if (l.nofollow === true) d.nofollow++; else if (l.nofollow === false) d.follow++;
  if (l.authority !== null && !isNaN(l.authority)) d.authority = Math.max(d.authority ?? 0, l.authority);
  if (l.spam_score !== null && !isNaN(l.spam_score)) d.spam = Math.max(d.spam ?? 0, l.spam_score);
  if (l.outbound !== null && !isNaN(l.outbound)) d.outbound = Math.max(d.outbound ?? 0, l.outbound);
  if (l.first_seen && (!d.first_seen || l.first_seen < d.first_seen)) d.first_seen = l.first_seen;
  if (l.target_url) d.targets.add(l.target_url);
  byDomain.set(l.source_domain, d);
}
const domains = [...byDomain.values()];
const totalLinks = domains.reduce((s, d) => s + d.links, 0);
const rd = domains.length;
const topDomain = domains.slice().sort((a, b) => b.links - a.links)[0];
const topShare = topDomain && totalLinks ? (topDomain.links / totalLinks) * 100 : 0;
const followKnown = live.filter((l) => l.nofollow !== null);
const followRatio = followKnown.length ? (followKnown.filter((l) => l.nofollow === false).length / followKnown.length) * 100 : null;
const tlds = countBy(domains.map((d) => d.domain.split(".").slice(rootDomain(d.domain).split(".").length > 2 ? -2 : -1).join(".")));

// ---------- 2. Anchor distribution ----------
const GENERIC = /^(click here|here|this|read more|learn more|more|website|this site|this website|link|source|visit|visit site|go|homepage|home|official site|check it out|this article|this post|via|see more|details|continue reading|view|download)$/i;
function classifyAnchor(a) {
  const s = a.toLowerCase().trim();
  if (!s || s === "[no anchor]" || s === "empty anchor") return "empty/image";
  if (/^(https?:\/\/|www\.)/.test(s) || s.includes(target)) return "url";
  if (brand.some((b) => s.includes(b))) return "branded";
  if (GENERIC.test(s)) return "generic";
  if (keywords.some((k) => s === k)) return "exact";
  if (keywords.some((k) => k.split(/\s+/).filter((w) => w.length > 2).some((w) => s.includes(w)))) return "partial";
  return keywords.length ? "natural/long-tail" : "other (no keywords given)";
}
const anchorLinks = live.filter((l) => l.anchor !== "");
const anchorTypes = countBy(anchorLinks.map((l) => classifyAnchor(l.anchor)));
const pct = (n, d) => (d ? Math.round((n / d) * 1000) / 10 : 0);
const anchorPct = Object.fromEntries(Object.entries(anchorTypes).map(([k, v]) => [k, pct(v, anchorLinks.length)]));
const topAnchors = Object.entries(countBy(anchorLinks.map((l) => l.anchor.toLowerCase()))).sort((a, b) => b[1] - a[1]).slice(0, 10);

// ---------- 4. Toxic heuristics (per domain) ----------
const SPAM_TLD = /\.(xyz|top|icu|buzz|click|loan|work|gq|ml|cf|tk|ga|rest|cam|monster|bid|win|review|party|racing|date|download|stream|trade|webcam|science|cyou|sbs|cfd)$/;
const SPAM_WORDS = /(casino|poker|slot|gambl|betting|\bbet\b|viagra|cialis|pharma|porn|xxx|escort|sex|payday|loan|replica|essay|crack|keygen|torrent|followers|likes)/i;
const SEO_FARM = /(directory|dir\b|links?\b|seo|backlink|submit|bookmark|article|linkbuild|webdir|freeads|classified)/i;
function toxicity(d) {
  const reasons = [];
  let s = 0;
  if (d.spam !== null && d.spam >= 60) { s += 5; reasons.push(`tool spam score ${d.spam}`); }
  else if (d.spam !== null && d.spam >= 30) { s += 2; reasons.push(`tool spam score ${d.spam}`); }
  if (SPAM_TLD.test(d.domain)) { s += 2; reasons.push("spam-prone TLD"); }
  if (SPAM_WORDS.test(d.domain)) { s += 3; reasons.push("spam keyword in domain"); }
  if ([...d.anchors.keys()].some((a) => SPAM_WORDS.test(a))) { s += 4; reasons.push("spam/injected anchor"); }
  if (SEO_FARM.test(d.domain.split(".")[0])) { s += 2; reasons.push("directory/link-farm style domain"); }
  if ((d.domain.match(/-/g) || []).length >= 3 || d.domain.length > 32) { s += 1; reasons.push("keyword-stuffed domain"); }
  if (d.links > 50) { s += 2; reasons.push(`${d.links} links from one domain (sitewide?)`); }
  if (d.outbound !== null && d.outbound > 1000) { s += 4; reasons.push(`${d.outbound} outbound links on page`); }
  else if (d.outbound !== null && d.outbound > 100) { s += 2; reasons.push(`${d.outbound} outbound links on page`); }
  if (keywords.length && d.anchors.size && [...d.anchors.keys()].every((a) => keywords.includes(a)) && d.links >= 3) { s += 2; reasons.push("100% exact-match anchors"); }
  if (d.authority !== null && d.authority < 5 && s > 0) { s += 1; reasons.push("near-zero authority"); }
  if (market && (d.language || d.country) && d.language !== market && d.country !== market && s > 0) { s += 1; reasons.push("off-market language/country"); }
  const risk = s >= 5 ? "high" : s >= 3 ? "medium" : "low";
  return { score: s, risk, reasons };
}
for (const d of domains) d.tox = toxicity(d);
const high = domains.filter((d) => d.tox.risk === "high").sort((a, b) => b.tox.score - a.tox.score);
const medium = domains.filter((d) => d.tox.risk === "medium");
const toxicRatio = rd ? (high.length / rd) * 100 : 0;

// ---------- 5. Top pages ----------
const topPages = Object.entries(countBy(live.filter((l) => l.target_url).map((l) => l.target_url))).sort((a, b) => b[1] - a[1]).slice(0, 10);

// ---------- 7. Velocity ----------
let velocity = null;
const dated = domains.filter((d) => d.first_seen);
if (dated.length >= Math.max(5, rd * 0.5)) {
  const now = Date.now(), day = 864e5;
  const last90 = dated.filter((d) => now - d.first_seen < 90 * day).length;
  const prev90 = dated.filter((d) => now - d.first_seen >= 90 * day && now - d.first_seen < 180 * day).length;
  const weekly = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((w) => dated.filter((d) => now - d.first_seen >= w * 7 * day && now - d.first_seen < (w + 1) * 7 * day).length);
  const avgWeek = weekly.slice(1).reduce((a, b) => a + b, 0) / 12;
  velocity = { new_rd_last_90d: last90, new_rd_prev_90d: prev90, change_pct: prev90 ? Math.round(((last90 - prev90) / prev90) * 100) : null, spike_this_week: avgWeek > 0 && weekly[0] >= avgWeek * 10, lost_links: lost.length };
}

// ---------- 6. Gap ----------
let gap = null;
const gapFiles = [].concat(args.gap || []).filter((g) => g !== true);
if (gapFiles.length) {
  const mine = new Set(domains.map((d) => d.domain));
  const comp = new Map();
  for (const gf of gapFiles) {
    const { links: cl } = normalize(loadRecords(gf));
    const seen = new Set();
    for (const l of cl.filter((x) => !x.lost)) {
      if (seen.has(l.source_domain)) continue;
      seen.add(l.source_domain);
      const c = comp.get(l.source_domain) || { domain: l.source_domain, competitors: 0, authority: null, anchors: new Map(), links: 0, outbound: l.outbound };
      c.competitors++;
      if (l.authority !== null && !isNaN(l.authority)) c.authority = Math.max(c.authority ?? 0, l.authority);
      comp.set(l.source_domain, c);
    }
  }
  const all = [...comp.values()];
  const opportunities = all.filter((c) => !mine.has(c.domain) && c.domain !== target && toxicity(c).risk !== "high")
    .sort((a, b) => b.competitors - a.competitors || (b.authority ?? -1) - (a.authority ?? -1)).slice(0, 20);
  gap = {
    competitors: gapFiles.length,
    shared: all.filter((c) => mine.has(c.domain)).length,
    only_target: [...mine].filter((d) => !comp.has(d)).length,
    opportunities: opportunities.map((o) => ({ domain: o.domain, links_to_competitors: o.competitors, authority: o.authority })),
  };
}

// ---------- Scoring with data-sufficiency gate ----------
const factors = [];
const add = (name, weight, measured, score, note) => factors.push({ name, weight, measured, score: measured ? Math.round(score) : null, note });
add("Referring domain count", 20, !domainOnly || rd > 0, rd >= 100 ? 100 : rd >= 50 ? 80 : rd >= 20 ? 60 : rd >= 10 ? 40 : 20, `${rd} referring domains`);
const withAuth = domains.filter((d) => d.authority !== null);
const strong = withAuth.filter((d) => d.authority >= 20).length;
add("Domain quality distribution", 20, withAuth.length >= Math.max(5, rd * 0.5), (() => { const p = pct(strong, withAuth.length); return p >= 40 ? 100 : p >= 25 ? 75 : p >= 10 ? 50 : 25; })(), withAuth.length ? `${pct(strong, withAuth.length)}% of domains with authority ≥ 20` : "no authority column");
const anchorMeasured = anchorLinks.length >= 10;
add("Anchor text naturalness", 15, anchorMeasured, (() => {
  let s = 100;
  const b = anchorPct.branded || 0, e = anchorPct.exact || 0, p = anchorPct.partial || 0;
  if (b < 30) s -= (30 - b) * 1.5;
  if (keywords.length) { if (e > 10) s -= (e - 10) * 4; if (p > 25) s -= (p - 25) * 2; }
  return Math.max(0, s);
})(), anchorMeasured ? (keywords.length ? "branded/exact/partial measured" : "exact/partial not measured: pass --keywords") : "fewer than 10 anchors");
add("Toxic link ratio (heuristic)", 20, !domainOnly && rd >= 5, toxicRatio < 2 ? 100 : toxicRatio < 5 ? 80 : toxicRatio < 10 ? 60 : toxicRatio < 20 ? 30 : 10, `${high.length} high-risk of ${rd} domains (${pct(high.length, rd)}%)`);
add("Link velocity trend", 10, Boolean(velocity), velocity ? (velocity.spike_this_week ? 40 : velocity.change_pct === null || velocity.change_pct >= -5 ? 100 : velocity.change_pct >= -20 ? 70 : 40) : 0, velocity ? `${velocity.new_rd_last_90d} new RDs last 90d vs ${velocity.new_rd_prev_90d} before` : "no first-seen dates");
add("Follow/nofollow ratio", 5, followKnown.length >= 10, followRatio >= 60 ? 100 : followRatio >= 40 ? 60 : 30, followRatio !== null ? `${Math.round(followRatio)}% follow` : "no nofollow column");
const geoKnown = domains.filter((d) => d.language || d.country);
const geoMatch = market ? geoKnown.filter((d) => d.language === market || d.country === market).length : 0;
add("Geographic relevance", 10, Boolean(market) && geoKnown.length >= Math.max(5, rd * 0.5), (() => { const p = pct(geoMatch, geoKnown.length); return p >= 50 ? 100 : p >= 20 ? 60 : 30; })(), market ? `${pct(geoMatch, geoKnown.length)}% match '${market}'` : "pass --market to measure");

const measured = factors.filter((f) => f.measured);
let health;
if (measured.length >= 4) {
  const w = measured.reduce((s, f) => s + f.weight, 0);
  health = Math.round(measured.reduce((s, f) => s + f.score * f.weight, 0) / w);
} else health = null;
// Validation gate: unmeasured factors must not carry numbers.
for (const f of factors) if (!f.measured) f.score = null;
if (health !== null && measured.length < 4) throw new Error("validation: score without sufficient data");

// ---------- Disavow ----------
if (args.disavow && args.disavow !== true) {
  const today = new Date().toISOString().slice(0, 10);
  const body = [
    `# Disavow candidates for ${target} (heuristic — review every line before uploading)`,
    `# Generated: ${today} · Source: ${sourceName} · Domains: ${high.length}`,
    ...high.map((d) => `# ${d.tox.reasons.join("; ")}\ndomain:${d.domain}`),
  ].join("\n") + "\n";
  writeFileSync(args.disavow, body);
}

// ---------- Output ----------
const result = {
  target, source: sourceName, confidence, file,
  columns_detected: columns, domain_level_only: domainOnly,
  profile: { live_links: totalLinks, referring_domains: rd, lost_links: lost.length, follow_ratio: followRatio === null ? null : Math.round(followRatio), top_domain: topDomain ? { domain: topDomain.domain, share_pct: Math.round(topShare) } : null, tlds: Object.fromEntries(Object.entries(tlds).sort((a, b) => b[1] - a[1]).slice(0, 8)) },
  anchors: { total: anchorLinks.length, distribution_pct: anchorPct, top: topAnchors },
  toxic: { high: high.map((d) => ({ domain: d.domain, score: d.tox.score, reasons: d.tox.reasons })), medium_count: medium.length, ratio_pct: pct(high.length, rd) },
  top_pages: topPages, velocity, gap,
  score: { health_score: health, status: health === null ? `INSUFFICIENT DATA (${measured.length}/7 factors measured)` : "scored", factors },
};

if (args.json) { console.log(JSON.stringify(result, null, 2)); process.exit(0); }

const L = [];
const src = `${sourceName} (${confidence})`;
L.push(`# Backlink analysis: ${target}`, "");
L.push(health === null ? `**Backlink Health Score: INSUFFICIENT DATA (${measured.length}/7 factors measured)**` : `**Backlink Health Score: ${health}/100**  (${measured.length}/7 factors measured · source ${src})`, "");
L.push("| Factor | Weight | Score | Basis |", "| --- | --- | --- | --- |");
for (const f of factors) L.push(`| ${f.name} | ${f.weight}% | ${f.measured ? f.score : "Not assessed"} | ${f.note} |`);
L.push("", "## 1. Profile overview", `- Live links: ${totalLinks} · Referring domains: ${rd} · Lost: ${lost.length}${domainOnly ? " · domain-level export only" : ""}`);
if (followRatio !== null) L.push(`- Follow ratio: ${Math.round(followRatio)}% ${followRatio >= 60 ? "(good)" : followRatio >= 40 ? "(warning)" : "(critical)"}`);
if (topDomain) L.push(`- Largest domain: ${topDomain.domain} with ${Math.round(topShare)}% of links ${topShare > 25 ? "(critical concentration)" : topShare > 10 ? "(warning)" : "(fine)"}`);
L.push(`- TLDs: ${Object.entries(result.profile.tlds).map(([k, v]) => `.${k} ${v}`).join(", ") || "n/a"}`);
L.push("", "## 2. Anchor distribution", anchorLinks.length ? Object.entries(anchorPct).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}%`).join("\n") : "- Not assessed (no anchor column)");
if (anchorPct.exact > 15) L.push(`- ⚠ Exact-match anchors at ${anchorPct.exact}% (> 15% review threshold)`);
if (anchorLinks.length && (anchorPct.branded || 0) < 15) L.push(`- ⚠ Branded anchors only ${anchorPct.branded || 0}% (brand terms: ${brand.join(", ")})`);
if (topAnchors.length) L.push(`- Top anchors: ${topAnchors.slice(0, 6).map(([a, n]) => `"${a}" ×${n}`).join(", ")}`);
L.push("", "## 4. Toxic signals (heuristic, review before acting)", `- High risk: ${high.length} domains (${pct(high.length, rd)}%) · Medium: ${medium.length}`);
for (const d of high.slice(0, 15)) L.push(`  - ${d.domain}: ${d.tox.reasons.join("; ")}`);
if (args.disavow && args.disavow !== true) L.push(`- Disavow candidates written to ${args.disavow}`);
if (topPages.length) { L.push("", "## 5. Top linked pages"); for (const [u, n] of topPages) L.push(`- ${n} × ${u}`); }
if (gap) {
  L.push("", `## 6. Competitor gap (${gap.competitors} competitor export${gap.competitors > 1 ? "s" : ""})`, `- Shared domains: ${gap.shared} · Only linking to ${target}: ${gap.only_target}`);
  for (const o of gap.opportunities) L.push(`  - ${o.domain} → links to ${o.links_to_competitors} competitor(s)${o.authority !== null ? `, authority ${o.authority}` : ""}`);
}
L.push("", "## 7. Velocity", velocity ? `- New referring domains: ${velocity.new_rd_last_90d} (last 90d) vs ${velocity.new_rd_prev_90d} (prior 90d)${velocity.change_pct !== null ? `, ${velocity.change_pct}%` : ""}${velocity.spike_this_week ? "\n- ⚠ Spike this week ≥ 10× weekly average: check for negative SEO" : ""}` : "- Not assessed: export has no first-seen dates (point-in-time snapshot only)");
L.push("", `_Columns detected: ${Object.entries(columns).map(([k, v]) => `${k}←"${v}"`).join(", ") || "none"}_`);
console.log(L.join("\n"));

function countBy(arr) { const m = {}; for (const x of arr) m[x] = (m[x] || 0) + 1; return m; }
