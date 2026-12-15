# Backlink data sources

## Comparison

| Source | Cost | Any domain? | Gives | Confidence (`--source`) |
| --- | --- | --- | --- | --- |
| DataForSEO (API/MCP) | Pay per use | Yes | Everything incl. spam score, dates | 1.0 `dataforseo` |
| Ahrefs | Paid; free *Ahrefs Webmaster Tools* for verified sites | Yes (paid) | Everything, DR, first seen, lost | 1.0 `ahrefs` |
| Semrush | Paid (limited free) | Yes | Everything, Authority Score | 1.0 `semrush` |
| Moz Link Explorer | Limited free | Yes | DA, Spam Score | 1.0 `moz` |
| Majestic | Paid | Yes | Trust/Citation Flow | 1.0 `majestic` |
| Google Search Console | Free | Own site only | Linking sites/pages, anchors (sampled), no dates or nofollow | 0.8 `gsc` |
| Bing Webmaster Tools | Free | Own site only | Source URL, target, anchor (sampled) | 0.7 `bing` |
| Hand-made list | Free | — | Whatever you have | 0.6 `manual` |

Free sources are samples: they show the biggest links but cut the long tail, update slowly, and
have no authority or spam metrics. For a small site (< 500 links) they still cover most of
what matters.

## How to export

- **Ahrefs:** Site Explorer → Backlinks → Export (CSV, UTF-16 or UTF-8 both work). For gaps use
  each competitor's Backlinks or Referring domains export.
- **Semrush:** Backlink Analytics → Backlinks → Export CSV.
- **Moz:** Link Explorer → Inbound Links → Export CSV.
- **Majestic:** Site Explorer → Backlinks → Download.
- **GSC:** Links → "Top linking sites" or "Top linking text" → Export. "Export external links →
  Latest links" gives page-level URLs with dates (best GSC option).
- **Bing:** Backlinks → Export.
- **DataForSEO:** save `backlinks/backlinks/live` items as JSON (`items` array).
- **Ahrefs Webmaster Tools (free):** verify the site, then same export as Ahrefs.

## Columns the scripts understand

Matching is case-insensitive. Rename a header to one of these if detection misses it.

| Field | Accepted headers (first match wins) |
| --- | --- |
| Source URL | `source_url`, `url_from`, `Referring page URL`, `Source url`, `SourceURL`, `Source`, `Linking page` |
| Source domain (domain-only exports) | `domain_from`, `Referring domain`, `Source domain`, `Domain`, `Site` |
| Target URL | `target_url`, `url_to`, `Target URL`, `Link URL`, `Target` |
| Anchor | `anchor`, `Anchor text`, `AnchorText` |
| Nofollow | `Nofollow`, `FlagNoFollow`, `Dofollow` (inverted), `Link type`, `rel` |
| Authority (0–100; 0–1000 scaled) | `domain_from_rank`, `Domain rating`, `DR`, `Domain Authority`, `Authority Score`, `Page ascore`, `TrustFlow`, `Domain rank` |
| Spam score | `Spam Score`, `backlink_spam_score` |
| Outbound links on page | `External links`, `Outbound links`, `SourceOutboundLinks` |
| First seen | `first_seen`, `First seen`, `FirstIndexedDate`, `Date found` |
| Lost | `Lost`, `Lost link`, `Lost date`, `is_lost` |
| Country / language | `Country`, `Language` |
| Link count (domain-only) | `Linking pages`, `Links`, `Backlinks` |

Formats: CSV, TSV or semicolon-separated (detected automatically), UTF-8 or UTF-16, JSON
(array, or an object with `items`/`links`/`backlinks`), or `.txt` with one source URL per line
(verifier only).

## What each source unlocks

| Factor | Needs |
| --- | --- |
| Referring domains | any export |
| Domain quality | authority column |
| Anchor naturalness | anchor column, 10+ anchors (+ `--keywords` for exact/partial) |
| Toxic ratio | page-level source URLs (better with outbound links, spam score) |
| Velocity | first-seen dates |
| Follow ratio | nofollow column |
| Geo relevance | country or language column + `--market` |

A GSC "Top linking sites" export alone gives 1/7 factors, so it can't be scored: that's
expected. Combine with a full export, or report only what is measured.
