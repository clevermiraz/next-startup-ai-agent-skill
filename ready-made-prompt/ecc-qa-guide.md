# ECC (`ecc.tools`) — Multi-Agent Setup & Chrome QA Guide

A quick reference for using **ECC (`ecc-universal` + `ecc-agentshield`)** across AI coding agents and running automated QA tests in Google Chrome with the `browser-qa` skill.

---

## 1. Global Installation (Once per Computer)

```bash
npm install -g ecc-universal ecc-agentshield
```

Provides global binaries: `ecc`, `ecc-universal`, `ecc-install`, `ecc-memory-mcp`, `ecc-plan-canvas`, `ecc-control-pane`, and `agentshield`.

---

## 2. Enable ECC in Any AI Agent

### Guided multi-harness setup (Claude Code, Codex, Kimi)
```bash
ecc install --guided
```

### Install only the Chrome QA skill (`browser-qa`)
Run inside your project (or user-level for user-wide harnesses):

```bash
ecc install --target <agent> --skills browser-qa
```

### Supported `--target` values

| Scope | Target | Destination |
| --- | --- | --- |
| Project-local | `cursor` | `./.cursor/` |
| Project-local | `antigravity` | `./.agents/` |
| Project-local | `gemini` | `./.gemini/` |
| Project-local | `claude-project` | `./.claude/` |
| Project-local | `zed` / `kimi` / `codebuddy` / `joycode` / `adal` | `./.<agent>/` (or `./.kimi-code/`) |
| User-wide | `claude` | `~/.claude/` |
| User-wide | `codex` | `~/.codex/` |
| User-wide | `opencode` | `~/.config/opencode/` |
| User-wide | `qwen` / `hermes` / `openclaw` | `~/.<agent>/` |

Available full/partial profiles (via `--profile <name>`): `minimal`, `opencode`, `core`, `developer`, `security`, `research`, `full`.
Preview any install without writing files using `--dry-run`.

---

## 3. Chrome QA Prompts (`browser-qa` Skill)

### Option A: Read-only Chrome QA (safe for staging or production)

```text
Use the ECC `browser-qa` skill to run a QA test in Google Chrome on <URL>.
Test these flows:
1. <flow 1, e.g. landing page load, nav links, console and network errors>
2. <flow 2, e.g. search/filter, responsive layout at 375px / 768px / 1440px>

Check console errors, failed 4xx/5xx requests, Core Web Vitals (LCP, CLS, INP), layout overflow, and WCAG 2.2 AA accessibility. Stay strictly read-only and return a SHIP / SHIP WITH FIXES / DO NOT SHIP verdict with exact steps to reproduce any bugs.
```

### Option B: Interactive QA with forms & login (staging or localhost only)

```text
Use the ECC `browser-qa` skill to run a QA test in Google Chrome on <STAGING_OR_LOCAL_URL>.
Test these flows:
1. <auth flow: login -> protected page -> logout>
2. <form/CRUD flow: valid input success state + invalid input error state>
3. <responsive layout at 375px / 768px / 1440px and dark mode if applicable>

You have my opt-in to run form and auth interactions using test account <TEST_EMAIL> / <TEST_PASSWORD> (never production data). Redact any tokens or PII from screenshots. Return console errors, 4xx/5xx network failures, Core Web Vitals, accessibility findings, and a SHIP / SHIP WITH FIXES / DO NOT SHIP verdict with reproduction steps.
```

### Browser runtime notes
- **Claude Code:** connect `claude-in-chrome` (uses your real Chrome) or a Playwright MCP server.
- **Antigravity:** include `/browser` in your prompt to enable browser automation.
- **Safety default:** `browser-qa` is read-only by default; never run mutating journeys (payments, deletes, mass updates) against production URLs.

---

## 4. What `browser-qa` Checks

1. **Smoke Test** — console errors, 4xx/5xx network requests, desktop & mobile above-the-fold screenshots, Core Web Vitals (`LCP < 2.5s`, `CLS < 0.1`, `INP < 200ms`).
2. **Interactions** — nav links, valid/invalid form submissions, test-account auth flow, critical user journeys.
3. **Visual Regression** — screenshots at `375px`, `768px`, and `1440px` breakpoints; layout shifts (`> 5px`), overflow, dark mode. *(Reports `INCONCLUSIVE` if no baseline exists.)*
4. **Accessibility** — `axe-core` / WCAG 2.2 AA checks, keyboard navigation, landmarks.
5. **Verdict** — `SHIP`, `SHIP WITH FIXES`, `DO NOT SHIP`, or `INCONCLUSIVE`.

---

## 5. Handy ECC CLI Commands

```bash
ecc catalog profiles                          # List install profiles
ecc consult "browser qa" --target <agent>     # Recommend components for a task
ecc memory init --scope project               # Enable shared cross-agent memory
ecc doctor --target <agent>                   # Check for missing or drifted files
agentshield scan                              # Audit agent configs for security issues
```
