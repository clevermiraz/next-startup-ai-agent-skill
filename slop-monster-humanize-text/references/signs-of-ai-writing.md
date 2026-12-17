# Signs of AI writing — the catalogue

This catalogue lists patterns to review while editing. It draws on Wikipedia's
*Signs of AI writing*, maintained by WikiProject AI Cleanup, and the projects in
[sources.md](sources.md). These patterns can also appear in human writing.

The five groups correspond to the checker's scoring categories, but some advice
requires editorial judgment and has no regex check. Read the findings in context.
The complete automated rules are in `tools/deslop.py`.

---

## 1 · Vocabulary

Review these words for vague or promotional use. Keep necessary technical terms
and literal meanings when they fit the document, and report any remaining match.

**Words and phrases to review:**
`delve` · `tapestry` · `testament to` · `underscores` · `seamless(ly)` · `robust` ·
`navigate the landscape` · `in today's fast-paced world` · `it's important to note` ·
`it's worth noting` · `that being said` · `at the end of the day` · `unlock` ·
`supercharge` · `elevate` · `game-changing` · `revolutionise` · `harness the power of` ·
`dive deep` · `myriad` · `plethora` · `realm` · `ever-evolving` · `cutting-edge` ·
`transformative` · `paradigm shift` · `synergy` · `holistic` · `embark`

**Additional words to review in context:**
`leverage` · `foster` · `crucial` · `pivotal` · `streamline` · `empower` · `showcase` ·
`curated` · `meticulous` · `compelling` · `innovative` · `comprehensive` · `journey` ·
`solution` · `effortless` · `intuitive` · `world-class` · `best-in-class` · `unleash` · `boost`

The checker does not apply frequency allowances to these editorial lists. Its
implemented vocabulary patterns flag even a single match. Replace vague wording
with an explanation of what happens. Often a plain word such as `use` is enough.

## 2 · Constructions (the shapes)

Review sentence structures as well as individual words:

| Shape | Example | Fix |
|---|---|---|
| `not just X, but Y` | `It's not just a course, it's a journey` | Cut the first clause, keep the claim |
| `more than just` | `More than just another app` | Same |
| `whether you're X or Y` | `Whether you're a beginner or a pro…` | Name the one reader you mean |
| `that's where X comes in` | `That's where Acme comes in` | State what X does |
| `say goodbye to` | `Say goodbye to guesswork` | Name what replaces it |
| `imagine a…` | `Imagine a world where…` | Show it instead |
| hedged benefit | `helps you to`, `can help you` | Describe the benefit at the certainty the evidence supports |
| stacked hedging | `may potentially`, `could possibly` | Remove redundant hedges while preserving uncertainty |
| self-answering question | `The result? Faster shipping.` | A sentence |

Also review adjacent sentences that repeat a metaphor, manufacture a contrast
between audiences or introduce a second hook before explaining the first.
These broader problems require reading the paragraph in context.

Remove unnecessary process commentary and repeated summaries. Use formatting to
help the reader scan. Let paragraph and sentence length follow the material.

## 3 · Punctuation cadence

- Repeated em dashes within a sentence. Check whether the interruptions make it
  harder to follow. The checker uses 220-character windows.
- Stacked hyphenated compounds. The checker flags four within one sentence window.
- Semicolon density. The checker uses a threshold that scales with text length.

Punctuation can be appropriate even when it triggers a pattern. Review readability
and retain qualifications needed for accuracy.

## 4 · Rhythm

The checker recognizes two three-item list patterns, including
`faster, smarter, and better`. Review whether each item contributes information.
Keep a useful list at its natural length. A list's item count cannot establish
who wrote it.

## 5 · Invented proof

Never invent customer counts or other evidence. The checker flags numbers near
certain nouns, but it cannot determine whether the claim is supported. Verify the
claim before using `--allow-proof`, which keeps the warning and removes its score
penalty. Check dates and specifications too, even when no rule flags them.

---

## 6 · From Wikipedia's *Signs of AI writing* (WP:AISIGNS)

Distilled from the [WikiProject AI Cleanup field guide](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)
(read December 2026). Wikipedia-only items (citation markup, edit summaries, AfC drafts) are
left out. The root cause behind most of them: a model regresses to the mean, so a rare, specific
fact ("invented the first train-coupling device") becomes a generic, important-sounding one
("a revolutionary titan of industry"). The fix is almost always the specific fact.

### Content patterns

| Pattern | Words to watch | Fix |
|---|---|---|
| Puffed-up significance and legacy | `stands/serves as`, `a testament/reminder`, `pivotal/crucial/vital role/moment`, `marking a shift`, `reflects broader`, `setting the stage for`, `evolving landscape`, `indelible mark`, `deeply rooted` | State what happened. Cut the sentence about what it "represents". |
| Superficial `-ing` analysis tacked on | `, highlighting…`, `, underscoring…`, `, ensuring…`, `, reflecting…`, `, fostering…`, `, contributing to…`, `valuable insights`, `align/resonate with` | Delete the clause, or replace it with a sourced consequence. |
| Vague link instead of a relation | `connected to`, `associated with`, `in connection with` | Say the relation: "was CEO of", "taught at". |
| Weasel attribution, inflated sources | `experts argue`, `observers note`, `industry reports`, `several sources` (when there is one), `such as` before a full list | Name the source, or drop the claim. One source is one source. |
| Formulaic challenges/outlook ending | `Despite its…, X faces several challenges`, `Despite these challenges`, `Future outlook` | End on the last real fact. Mention a challenge only if it is specific and sourced. |
| Source-availability disclaimers (mid-2026+ models) | `based on available information`, `while specific details are limited`, `not widely documented`, `should be treated as… rather than…`, `does not by itself establish` | If a fact is missing, leave it out or mark `[needs source]`. Do not narrate the gap. |

### Language patterns

- **AI vocabulary changes by model year.** 2023–mid-2024: `additionally` (sentence-initial),
  `boasts`, `bolstered`, `crucial`, `delve`, `enduring`, `garner`, `intricate`, `interplay`,
  `key`, `landscape`, `meticulously`, `pivotal`, `underscore`, `tapestry`, `testament`,
  `valuable`, `vibrant`. Mid-2024–2025: `align with`, `enhance`, `fostering`, `highlighting`,
  `showcasing`. 2025–2026: `emphasizing`, `enhance`, `highlighting`, `showcasing`. Mid-2026 on:
  `challenge`, `clearer`, `dependable`, `echoed`, `foster`, `leverage`, `matters`,
  `multifaceted`, `practical`, `prioritize`, `quietly`, `steady`, `universally`, with very
  even 8–20-word sentences and few dashes. Density is the sign, not a single use; a synonym of
  a listed word is *not* a sign.
- **Avoiding plain `is`/`has`.** `serves as`, `stands as`, `functions as`, `represents`,
  `boasts`, `features`, `offers`, `refers to`. Write "is" and "has".
- **Negative parallelism.** `not just X, but also Y`, `it's not X, it's Y`, `no X, no Y,
  just Z`, and the reversed `Y rather than X`. Keep one only when a reader really holds the
  wrong idea being corrected.
- **Rule of three.** Adjective triplets and three-phrase lists, used to make thin analysis
  look complete. Use the real number of items.
- **Elegant variation (older models).** A different synonym for the same thing every
  sentence ("the singer… the artist… the vocalist"). Repeat the plain noun.

### Style and formatting

- Title Case Headings instead of sentence case.
- Bold scattered through prose; `**asterisks**` left in plain text.
- "Inline-header" bullets: `- **Label:** sentence` for content that should be a paragraph.
- Emoji at the start of headings or list items.
- A level-1 heading repeating the title, or several level-1 headings.
- Curly quotes in a codebase or document that otherwise uses straight ones.
- Em-dash overuse (strong 2022–2026). Newer models avoid dashes entirely and write uniform
  comma-and-period sentences, so "no dashes at all" is not proof of a human either.

### Chat residue pasted into the copy

`I hope this helps`, `Certainly!`, `Of course!`, `You're absolutely right!`, `Here is a…`,
`Would you like…`, `Let me know if…`, `is there anything else`, `As of my last knowledge
cutoff`, `As an AI`, unfilled blanks such as `[Insert company name]` or `[Describe the
section]`, and placeholder dates or URLs. Delete all of it; ask the author for the blanks.

### Keep these: signs of human writing

Wikipedia found these *more* common in human text, so do not edit them away:

- plain `is` / `has` / `there is` sentences;
- plain verbs: `wrote` not `authored`, `used` not `utilized`, `moved` not `relocated`,
  `tried` not `attempted`, `died` not `passed away`;
- definite claims, when true: `the only`, `the first`, `one of the best`;
- ordinary qualifiers: `very`, `perhaps`, `tends to`;
- small wordy habits: `in order to`, `as a result of`, `the fact that`.

### Weak signs: do not "fix" for these alone

Perfect grammar, mixed casual and formal register, bland prose, formal or academic wording in
general, a single transition word, missing citations. Judge the specific patterns above, never
the overall "feel".

---

## Review the complete draft

Use [principles.md](principles.md) to check the audience and purpose, the opening,
the progression between sentences, the evidence and the author's voice. Removing
recognized patterns is only part of the edit. Do not force fragments or opinions
into the draft to make it seem personal.
