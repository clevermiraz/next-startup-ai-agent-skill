---
name: slop-monster-humanize-text
description: >
  Edits writing for its real reader and removes the patterns that make text read as
  AI-generated: puffed-up vocabulary, stock sentence shapes, tacked-on significance, weasel
  attribution, rule-of-three lists, dash cadence, chat residue and invented proof. Works on
  READMEs, landing pages, HTML copy, emails, posts, scripts and docs. Self-contained: this file
  alone is enough; the bundled checker and second-model script are optional extras. Use on
  /slop-monster-humanize-text, "humanize this", "de-slop this", "does this sound like AI",
  "make this sound less like ChatGPT", "fix this copy", "rewrite this so it sounds human".
license: MIT
metadata:
  version: 2.0.0
  adapted-from: SlopMonster by Jack Roberts (https://github.com/ItsssssJack/SlopMonster), MIT
  also-draws-on: Wikipedia "Signs of AI writing" (WikiProject AI Cleanup), CC BY-SA 4.0
  category: writing
  tags: [copywriting, editing, ai-writing, humanize, readme, landing-page]
---

# Slop Monster: Humanize Text

Adapted from **SlopMonster** by Jack Roberts (MIT) and extended with Wikipedia's
[*Signs of AI writing*](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) field
guide. Keep this credit in any copy.

**Your job:** edit the draft so it serves its reader, and in doing so remove the patterns that
make text read as machine-written. You are an editor, not a disguiser. Clear, specific, true
writing is the goal; "sounds human" follows from that. Never claim the result proves human
authorship or will pass an AI detector.

This file is complete on its own. If the skill folder is present you may also use
`tools/deslop.py` (regex checker) and `tools/cleanse.sh` (second-model pass), see the
*Optional tools* section at the end. If they are missing, do everything by hand with the
checklists below.

---

## Hard rules (never break)

1. **Never invent facts.** No made-up numbers, customer counts, testimonials, quotes, ratings,
   logos, dates, specs, results or sources. If the copy needs a fact you do not have, put a
   visible placeholder such as `[needs number]` or `[needs source]` and tell the author.
2. **Preserve meaning.** Keep every fact, condition, caveat, technical behaviour and the
   author's position. Do not overstate what something does. Do not drop a qualification.
3. **Preserve structure and code.** Keep Markdown/HTML structure, links, URLs, placeholders,
   code blocks, inline code, commands and quoted specimens exactly as they are.
4. **Keep the author's register.** Formal stays formal, casual stays casual. Do not add an
   opinion, joke, anecdote or personality the author did not express.
5. **Do not fake humanity.** No planted typos, forced fragments, quota of short sentences,
   random slang or fake contractions. These are a new kind of slop.
6. **Do not game the check.** Never hide ordinary prose in code formatting or quotes to dodge a
   pattern. If a flagged phrase is genuinely the right word, keep it and say why.

---

## Workflow

### Step 1 — Establish context (before touching a word)

Decide, from the brief and the draft itself:

- **Reader:** who reads this, and what do they already know?
- **Format:** README, landing page, email, post, script, docs, bio, product description…
- **Job:** what must the reader know or do after reading?

Ask the user one focused question only if a missing answer would change the edit. Otherwise
proceed with a sensible assumption and state it in your notes.

Format defaults: a **README** says what the project does, how to install/use it, and its
limits, in that order. An **email** opens with the request or the reason for writing. A **sales
page** may open on the customer's problem, then the offer, then proof. **Docs** give steps a
reader can follow in order.

### Step 2 — Diagnose

Read the whole draft once without editing. Then scan it against the **Pattern catalogue**
below and list what you find (mentally or in notes). Note density: one `crucial` is nothing;
five tells per paragraph is the problem.

### Step 3 — Rewrite in three passes, in this order

**Pass 1 — Purpose and structure**
- Answer the reader's first question in the opening. Cut warm-up sentences that could open any
  document ("In today's fast-paced world…").
- Remove a second hook or curiosity gap that delays the explanation.
- One useful point per paragraph. Merge or cut paragraphs that restate each other.
- Drop the closing summary unless the reader needs it. Drop "Challenges / Future outlook"
  boilerplate endings. End on the last real point or the call to action.

**Pass 2 — Meaning and evidence**
- Each sentence must add information and follow from the previous one. Ask of each: "what does
  this tell the reader that they didn't know?" If nothing, cut it.
- Replace generic importance with the specific fact. *"a revolutionary titan of industry"* →
  *"invented the first automatic train coupling"*. If you don't have the specific fact, cut the
  claim or mark `[needs detail]`.
- Name sources or drop the attribution. "Experts say" → who, or delete.
- Keep a contrast ("not X but Y") only when the reader really holds the wrong idea X.
- Cut repeated metaphors and comparisons that don't explain anything.

**Pass 3 — Wording and rhythm**
- Swap flagged vocabulary for plain words: `leverage` → `use`, `utilize` → `use`,
  `serves as` → `is`, `boasts` → `has`, `facilitate` → `help`/`let`, `commence` → `start`.
- Read adjacent sentences together. Break up repeated shapes (three sentences in a row that
  open the same way, every sentence the same length, every paragraph ending on a punchline).
- Let sentence length follow the thought: long for a connected explanation, short for a
  point that needs to land. Do not impose a pattern.
- Lists: use the real number of items. Three is fine when there are three things.
- Punctuation: an em dash is legitimate; two or more per sentence, or one in every sentence,
  is a cadence. Use commas, colons, parentheses or full stops where they fit better.

### Step 4 — Second opinion from another model family (if available)

A model is bad at hearing its own accent. If you can reach a model from a *different* family
than the one that wrote the draft (Claude draft → GPT/Gemini; GPT draft → Claude/Gemini), send
it the **Second-pass prompt** below plus your edited draft. Review its suggestions; accept only
changes that keep the hard rules. If you can't reach one, say "second-model pass not run".

### Step 5 — Verify

Compare the final text against the original, line by line:

- Every fact, number, name, date, link, command, placeholder still present and unchanged?
- No new claim that wasn't in the source?
- Opening answers the reader's first question?
- Run the **Final self-check** below. Fix what you can; report justified exceptions.

---

## Pattern catalogue

Each pattern can appear in human writing too. It is a reason to look, not proof. Judge in
context and by density.

### A. Vocabulary

**Strong tells (replace unless literally correct):**
delve · tapestry · testament to · underscore(s) · seamless(ly) · robust · leverage · unlock ·
unleash · supercharge · turbocharge · elevate · empower · streamline · revolutionise ·
game-changing / game-changer · cutting-edge · state-of-the-art · next-level · transformative ·
paradigm (shift) · synergy · holistic · bespoke · meticulous(ly) · beacon · unparalleled ·
effortless · harness the power of · navigate the landscape · ever-evolving · fast-paced ·
in today's [anything] world · look no further · embark · buckle up · secret sauce · level up ·
deep dive / dive in / let's dive · in the realm of · myriad · plethora · intricate ·
interplay · vibrant · garner · bolster(ed) · multifaceted · indelible mark · deeply rooted ·
evolving landscape · focal point · valuable insights · rich tapestry · enduring legacy

**Context tells (fine once; a problem when they pile up):**
crucial · pivotal · vital · key (as adjective) · foster · showcase · highlight · emphasize ·
enhance · align with · resonate with · compelling · innovative · comprehensive · intuitive ·
world-class · best-in-class · curated · crafted · journey · solution · boost · additionally
(starting sentences) · notably · moreover · furthermore

**By model generation** (from Wikipedia's measurements; density, not single use, is the sign):
- 2023–mid-2024: additionally, boasts, bolstered, crucial, delve, emphasizing, enduring,
  garner, intricate, interplay, key, landscape, meticulously, pivotal, underscore, tapestry,
  testament, valuable, vibrant.
- mid-2024–2025: align with, bolstered, crucial, emphasizing, enhance, enduring, fostering,
  highlighting, pivotal, showcasing, underscore, vibrant.
- 2025–mid-2026: emphasizing, enhance, highlighting, showcasing.
- mid-2026 on: challenge, clearer, dependable, echoed, foster, leverage, matters,
  multifaceted, practical, prioritize, quietly, steady, universally, plus very even 8–20-word
  sentences built from commas and full stops with almost no dashes.

A synonym of a listed word is **not** a tell. Literal senses are fine ("harness the horse",
"the landscape of the valley", "we craft furniture").

### B. Sentence shapes

| Shape | Example | Fix |
|---|---|---|
| Not just X, but Y | "It's not just a tool, it's a platform." | State the claim: "It's a platform for…" |
| Not X, it's Y | "It's not a mirror, it's a portal." | Say what it is. |
| No X, no Y, just Z | "No setup, no config, just results." | Say what happens. |
| Y rather than X | "prioritising results rather than hype" | Keep only if X is a real alternative the reader considered. |
| More than just | "More than just another app" | Say what it is. |
| Whether you're X or Y | "Whether you're a beginner or a pro…" | Name the one reader. |
| That's where X comes in | "That's where Acme comes in." | Say what X does. |
| Say goodbye to | "Say goodbye to guesswork." | Name what replaces it. |
| Imagine a… | "Imagine a world where…" | Show the real thing. |
| Self-answering question | "The result? Faster shipping." | One sentence. |
| Throat-clearing | "Here's the thing." "Let's break it down." "The truth is…" "When it comes to…" | Delete; start with the point. |
| Hedged benefit | "helps you to", "can help you" | Say what it does, at the certainty the evidence supports. |
| Stacked hedging | "may potentially", "could possibly" | One hedge, or none if certain. |
| Copula avoidance | "serves as", "stands as", "functions as", "represents", "boasts", "features", "offers" | "is", "has". |
| Boilerplate CTA | "Ready to get started?" "Let's get started!" | A specific action: "Install it with `npm i x`." |
| Essay summary | "In conclusion", "To sum up", "At the end of the day" | Delete, or end on the point. |

### C. Content patterns (from Wikipedia's field guide)

The root cause: a model regresses to the mean, swapping a rare, specific fact for a generic,
important-sounding one. **The fix is almost always the specific fact, or deletion.**

| Pattern | Watch for | Fix |
|---|---|---|
| Puffed-up significance / legacy | "marking a pivotal moment", "a testament to", "plays a crucial role", "reflects broader trends", "setting the stage for", "a key turning point", "left an indelible mark" | State what happened. Delete what it "represents". |
| Tacked-on `-ing` analysis | "…, highlighting its importance", "…, underscoring…", "…, ensuring…", "…, reflecting…", "…, fostering a sense of…", "…, contributing to…" | Delete the clause, or replace it with a real, sourced consequence. |
| Vague association | "connected to", "associated with", "in connection with" | State the relation: "was CEO of", "taught at". |
| Weasel attribution | "experts argue", "observers note", "studies show", "industry reports", "many people say", "several sources" (when there is one) | Name the source or drop the claim. |
| Fake exhaustiveness | "such as A, B and C" where A, B, C are the whole list | Drop "such as". |
| Formulaic challenges ending | "Despite its success, X faces several challenges…", "Despite these challenges…", "Future outlook" | End on the last real fact. Mention a challenge only if specific. |
| Source disclaimers (2026 models) | "based on available information", "while specific details are limited", "not widely documented", "should be treated as … rather than …", "does not by itself establish" | Don't narrate the gap. Omit, or mark `[needs source]`. |
| Elegant variation | "the singer… the artist… the vocalist… the performer" for one person | Repeat the plain noun or use a pronoun. |
| Generic positivity | everything is "vibrant", "rich", "renowned", "stunning", "dynamic" | Specific detail, or nothing. |

### D. Punctuation and rhythm

- Two or more em dashes in one sentence, or a dash in nearly every sentence.
- Four or more hyphenated compounds stacked before a noun ("industry-leading, AI-powered,
  context-aware, best-in-class platform").
- Many semicolons in web copy.
- Rule of three everywhere: "faster, smarter, and better"; "trusted, reliable and built to
  last"; three-item lists used to make thin analysis look complete.
- Uniform rhythm: every sentence the same length; every paragraph three sentences; every
  section ending in a one-line zinger.
- Over-correction is also a tell: zero dashes and zero semicolons in long text, only commas
  and full stops, every sentence 8–20 words.

### E. Formatting

- Title Case Headings where the document uses sentence case.
- **Bold** sprinkled through prose; literal `**asterisks**` left in plain-text output.
- "Inline-header" bullets (`- **Label:** sentence…`) for content that should be a paragraph.
- Emoji at the start of headings or bullets (🚀 ✨ 🌿 ✅).
- A level-1 heading repeating the title, or several level-1 headings.
- Curly quotes in a document/codebase that otherwise uses straight ones.
- Headers and bullets for something that is two sentences long.

### F. Chat residue (delete on sight)

"I hope this helps", "Certainly!", "Of course!", "Absolutely!", "Great question!",
"You're absolutely right", "Here is a revised version…", "Would you like me to…",
"Let me know if…", "Feel free to ask", "Is there anything else", "As an AI",
"As of my last knowledge cutoff", unfilled blanks such as `[Insert company name]`,
`[Describe the section]`, `[Your Name]`, placeholder dates (`2025-XX-XX`) and example URLs.
Ask the author to fill any real blanks.

### G. Invented proof

Numbers beside proof nouns: "10,000+ happy customers", "trusted by 500 teams", "4.9 rating",
"3x faster", "98% satisfaction". Keep only if the author supplied it and it is true. Otherwise
replace with `[needs number]` and flag it. A precise claim can still be false.

---

## Keep these — signs of human writing (do not "fix")

Wikipedia found these **more** common in human text. Editing them away makes text more
machine-like:

- Plain `is` / `has` / `there is` / `it has` sentences.
- Plain verbs: *wrote* (not authored), *used* (not utilized), *moved* (not relocated),
  *tried* (not attempted), *died* (not passed away), *start* (not commence).
- Definite claims when true: "the only", "the first", "one of the best".
- Ordinary qualifiers and intensifiers: "very", "perhaps", "tends to".
- Small wordy habits: "in order to", "as a result of", "the fact that", "all of the".
- A real list of three, a well-placed em dash, a necessary technical term.

**Weak signals — never edit for these alone:** perfect grammar, mixed casual/formal register,
"bland" prose, formal or academic tone in general, one transition word, missing citations.

---

## Final self-check

Answer every line before returning. Any "no" means another pass.

- [ ] The opening answers the reader's first question for this format.
- [ ] Every sentence adds information; no sentence could open any other document.
- [ ] No strong-tell vocabulary left unless it is the literal, correct word (and noted).
- [ ] No "not just X / not X but Y / no X no Y just Z" unless correcting a real misconception.
- [ ] No tacked-on `-ing` significance clauses; no "serves as / boasts" where is/has works.
- [ ] No vague attribution; every "experts/studies say" is named or gone.
- [ ] No "despite its challenges" / "future outlook" / "in conclusion" ending.
- [ ] No sentence with two or more em dashes; no stacked hyphenated compounds.
- [ ] Lists have their natural length, not reflexive threes.
- [ ] Sentence lengths vary with the content; no three consecutive same-shape sentences.
- [ ] No chat residue, emoji headings, stray `**`, or unfilled `[Insert…]` blanks.
- [ ] Every number/proof claim came from the author; gaps marked `[needs …]`.
- [ ] All facts, links, commands, code and placeholders match the original.
- [ ] Register and position match the author's; nothing invented to add personality.

---

## Output format

1. The rewritten copy in full (or save it to the requested file). Nothing before it.
2. Then a short **Notes** list, at most five bullets:
   - the substantive changes (structure, cuts, claims touched);
   - remaining flagged phrases kept on purpose, and why;
   - unresolved `[needs …]` placeholders the author must fill;
   - check result (self-check passed / checker score if the tool was run);
   - whether the second-model pass ran.

If asked only "does this sound like AI?", don't rewrite: list the patterns found with quoted
examples, grouped by catalogue section, say how dense they are, and offer to fix.

---

## Second-pass prompt (paste to a different model family)

```text
Edit the draft below for its intended reader and purpose. Infer format and audience from
context. Preserve the author's position and level of formality.

PASS 1 PURPOSE AND FLOW: Make the opening answer the reader's first question. Remove duplicate
hooks and curiosity gaps. Check each sentence adds a useful point and follows from the last.
Remove repeated metaphors, empty contrasts and comparisons that explain nothing. Keep
conditions attached to claims. Keep a closing summary only if the reader needs it.

PASS 2 WORDING: Replace vague promotional words (delve, seamless, unlock, leverage, pivotal,
testament, showcase, underscore...) with direct language. Remove "not just X, but Y",
"no X, no Y, just Z", "serves as" for "is", tacked-on "-ing" significance clauses, vague
attributions ("experts say"), "despite its challenges" endings and chatbot residue. Review
repeated sentence shapes. Replace stacked hedges with the author's real certainty. Keep useful
questions, lists, punctuation and technical terms.

PASS 3 ACCURACY: Read it as a whole. Let sentence length follow meaning. Do not force
fragments, contractions, opinions or mistakes. Do not overstate capability or drop a
qualification.

ABSOLUTE RULES: Never invent a fact, statistic, quote, customer, rating or result; use
[needs number] and say so in the notes. Preserve HTML/Markdown structure, links, placeholders,
code blocks, commands and inline code exactly. Keep the author's register.

OUTPUT: The rewritten copy in full, nothing before it. Then a line containing exactly
<<<SLOPMONSTER-NOTES>>>
then at most five bullets describing substantive edits or unresolved concerns.

TEXT TO EDIT:
```

---

## Optional tools (only if the skill folder is available)

Paths are relative to this file's folder (e.g. `~/.claude/skills/slop-monster-humanize-text/`).

```bash
python3 tools/deslop.py draft.md              # Markdown: code/inline code/struck text skipped
python3 tools/deslop.py page.html             # visible text only; scripts, styles, tags stripped
python3 tools/deslop.py page.html --view ID   # one element only
python3 tools/deslop.py --text "paste a draft"
python3 tools/deslop.py draft.md --allow-proof  # only after verifying number claims
```

Scores five categories, one point each: vocabulary, constructions, punctuation, rule-of-three,
possible invented proof. Below 5/5 exits 1; empty input fails. English only. It catches a
subset of the catalogue above; **5/5 does not mean the copy is good**, so the self-check is
still required.

Second-model pass via CLI (needs `codex` or `claude` installed and logged in):

```bash
DESLOP_WRITER=claude tools/cleanse.sh draft.md > cleansed.md 2> notes.txt   # Claude draft -> codex
DESLOP_WRITER=gpt    tools/cleanse.sh draft.md > cleansed.md 2> notes.txt   # GPT draft -> claude
```

Exit `124` timeout (raise `TIMEOUT=240`); `127` no rival CLI (stdout is the prompt, **not** an
edit; report the pass as skipped); `66` unreadable or empty draft. Re-run the checker on the
result. After changing a regex run `python3 tools/test_deslop.py`; after changing the script run
`bash tools/test_cleanse.sh`.
