# Link quality, toxic patterns and disavow rules

## Toxic patterns

### Definite spam (flag)
1. Page with thousands of outbound links (link farm)
2. Domain not indexed in Google (`site:domain.com` returns nothing)
3. Freshly registered domain with many outbound links
4. Same exact-match anchor from 5+ unrelated domains
5. Doorway pages: thin, keyword-stuffed content
6. Hacked sites: pharma/casino/adult injections near your link
7. Known PBN / link networks: similar themes, hosting, templates, everyone linking to the same money sites
8. Sitewide footer/sidebar links from unrelated domains
9. Spun or auto-generated articles
10. Domains with a manual Google penalty

### Likely spam (review manually)
11. Domain where most links are outbound
12. Foreign-language site linking to content in another language, with no reason
13. Expired domains rebuilt only to sell links
14. Pages with 50+ outbound links
15. Parked domains or domains with no real traffic
16. Reciprocal link patterns across 10+ domains
17. Thin Web 2.0 properties (free blogs made only for links)
18. Article directories
19. Low-quality guest post networks ("write for us" farms selling posts)
20. Unrelated niches (pet blog linking to a SaaS tool)

### Watch (usually harmless, low value)
21. Social bookmarking at scale
22. Forum profile links (not real discussions)
23. Press release syndication
24. Coupon/deal aggregators
25. Generic directories (industry directories are fine)
26. Hidden or invisible anchors
27. Cloaked pages
28. Thin affiliate sites
29. Comment links without editorial context
30. Nofollow-only domains (no harm, little SEO value)

## What the analyzer's heuristic score means

| Signal | Points |
| --- | --- |
| Tool spam score ≥ 60 / ≥ 30 (Moz, DataForSEO) | 5 (high on its own) / 2 |
| Spam/injected anchor (casino, pharma, adult, loans…) | 4 |
| Spam keyword in the domain | 3 |
| Spam-prone TLD (.xyz, .top, .icu, .tk…) | 2 |
| Directory/link-farm style name | 2 |
| > 50 links from one domain (sitewide) | 2 |
| Page with > 100 / > 1000 outbound links | 2 / 4 |
| 100% exact-match anchors from a domain | 2 |
| Keyword-stuffed domain (3+ hyphens or very long) | 1 |
| Near-zero authority (only adds when other signals exist) | 1 |
| Off-market language/country (only adds when other signals exist) | 1 |

High risk = 5+, medium = 3–4. A legit .xyz startup with one link scores 2 = low. Always look
before deciding.

## Anchor benchmarks by industry

| Industry | Branded | URL | Generic | Exact | Partial |
| --- | --- | --- | --- | --- | --- |
| SaaS | 40–55% | 15–20% | 10–15% | 3–8% | 10–15% |
| E-commerce | 35–45% | 15–25% | 10–15% | 5–10% | 10–20% |
| Local service | 45–60% | 10–15% | 15–20% | 5–10% | 5–10% |
| Publisher/blog | 30–40% | 20–30% | 10–15% | 3–8% | 10–20% |
| Agency | 40–50% | 15–20% | 10–15% | 5–10% | 10–15% |

## Velocity red flags

| Pattern | Likely meaning | Action |
| --- | --- | --- |
| 10× normal new links in a week | Negative SEO or a viral hit | Check the sources; spammy → prepare disavow, real press → celebrate |
| 50%+ links lost in a month | Penalty, site migration, or the linking site died | Check GSC manual actions, redirects |
| No new links for 3+ months | Nothing linkable being published | Content/PR plan |
| All new links from one TLD or country | Coordinated link building | Review the sources |

## Disavow

**Disavow when:** there is a manual action in GSC for unnatural links · clear negative SEO
attack · toxic domains > 10% of the profile · confirmed PBN/link farm links that someone
bought in the past.

**Don't disavow:** random low-quality links (Google ignores them) · nofollow links · legit
low-authority sites · a handful of spam links (< 2% of the profile). Over-disavowing can remove
links that were helping.

Format (UTF-8 .txt, upload at search.google.com/search-console/disavow-links):
```
# Disavow for example.com — reviewed 2026-12-15
domain:spamsite1.com
domain:linkfarm2.net
https://specific-page.example/only-this-url
```
Use `domain:` lines, not single URLs, for spam domains. Keep the file: a new upload replaces
the old one.

## Link building priorities (for opportunities)

1. Reclaim: 404 pages with links → 301; lost links from good domains → contact
2. Unlinked brand mentions → ask for the link
3. Gap domains linking to 2+ competitors (resource pages, "best X tools" listicles, comparisons)
4. Linkable assets: original data, free tools, templates, in-depth guides
5. Partners, integrations, customers, communities where the product is genuinely discussed
