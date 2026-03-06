## 1) Core OpenClaw Skills to Install

### A) Get viral/trending content from X

**Skill:** `browsex`

* Purpose: browse X via OpenClaw’s browser tool; works read-only without login; can also post/like/retweet if you log in. ([Termo][1])
* Install:

```bash
npx clawhub@latest install browsex
```

Why this is best for hackathon: it avoids many X API access issues. You can still pull **"trending"** by querying X search pages for SDG hashtags + sorting by "Top".

---

### B) Classify posts into SDGs (structured)

**Skill:** `ontology`

* Purpose: structured concepts/relationships → perfect to build an SDG taxonomy and consistent classification outputs. ([kdnuggets.com][2])
* Install:

```bash
npx clawhub@latest install ontology
```

---

### C) Get fresh context / verify what the "viral post" is about

**Skill:** `tavily-search`

* Purpose: fast web search for agents; useful to add context and reduce misinformation risk. ([kdnuggets.com][2])
* Install:

```bash
npx clawhub@latest install tavily-search
```

---

### D) Turn long threads into clean briefs for Telegram

**Skill:** `summarize`

* Purpose: compress long content into structured summaries (great for "viral thread → 6 bullet brief"). ([kdnuggets.com][2])
* Install:

```bash
npx clawhub@latest install summarize
```

---

### E) Security hardening (strongly recommended)

ClawHub has had **real malware / social-engineering incidents** in skills and even in skill-page comments. Treat skills like executable code. ([The Verge][3])

**Skill (example):** `ClawDefender` (security scanner / sanitizer) appears in the public skill index. ([Termo][4])

* Install (confirm exact slug via `clawhub search` on your machine):

```bash
npx clawhub@latest search clawdefender
npx clawhub@latest install <exact-slug-returned>
```

---

## 2) Optional Skills (Nice-to-have)

### WhatsApp later

**Skill:** `wacli` (WhatsApp CLI integration) ([kdnuggets.com][2])

```bash
npx clawhub@latest install wacli
```

### Telegram build tooling (if you want a "builder" skill)

A "Telegram Bot Builder" skill exists in the public index. ([Termo][4])
(You already have Telegram installed; so optional.)

---

## 3) Map Skills → Your Agent Roles

### Trend Researcher

* `browsex` → pull candidate viral posts + metrics (likes/retweets/replies) ([Termo][1])

### Campaign Strategist

* `ontology` → classify SDG + choose angle + target audience ([kdnuggets.com][2])

### Content Creator

* **FLock API** (open-source model inference) → generate campaign assets (tweet thread, Telegram post, WhatsApp broadcast)
* `summarize` → turn long source into concise briefs ([kdnuggets.com][2])

### Distribution Manager

* Telegram bot (your existing integration)

### Impact Analyst

* internal logic + (optional) `tavily-search` for context validation ([kdnuggets.com][2])

---

## 4) The Exact "Trending Viral SDG Posts on X" Workflow

### Step 0 — Define your SDG keyword packs (MVP)

Create a simple SDG query library (start small, expand later):

* **SDG 3 (Health):** `#publichealth #mentalhealth #malaria #vaccines`
* **SDG 4 (Education):** `#education #edtech #scholarships #literacy`
* **SDG 13 (Climate):** `#climateaction #climatechange #treeplanting #sustainability`
* **SDG 6 (Clean Water):** `#cleanwater #WASH #watercrisis`
* **SDG 8 (Decent Work):** `#jobs #youthemployment #SMEs`

### Step 1 — Use `browsex` to search X for each SDG pack

For each SDG, open:

* `https://x.com/search?q=<QUERY>&src=typed_query`
* Use "Top" results (best proxy for viral/trending without X API)

`browsex` provides the browser actions + snapshot extraction patterns. ([Termo][1])

### Step 2 — Compute "virality score"

From each extracted post:

* likes, reposts, replies
* posted_at time (if available)
* compute:

```
virality = (likes + 2*reposts + replies) / max(1, minutes_since_posted)
```

Keep top N per SDG.

### Step 3 — SDG classification (even if you searched by SDG terms)

Use `ontology` to force structured output:

```json
{
 "sdg": 13,
 "label": "Climate Action",
 "confidence": 0.0-1.0,
 "why": ["reason1","reason2"]
}
```

This makes your system defensible and judge-friendly. ([kdnuggets.com][2])

### Step 4 — Context check (optional but impressive)

If a post references an event/claim:

* run `tavily-search` to fetch quick context and add 2–3 bullet "what this is about". ([kdnuggets.com][2])

### Step 5 — Summarize into a Telegram-ready "Trend Card"

Use `summarize` to output a compact card:

* What happened
* Why it's trending
* SDG mapping
* Suggested campaign angle

### Step 6 — Send to Telegram as an approval workflow

Telegram message format (MVP):

* Trend headline + virality score
* SDG label + confidence
* 3 suggested posts (from FLock)
* Inline buttons: Approve / Edit / Skip

---

## 5) Install Command Bundle (Copy/Paste)

```bash
npx clawhub@latest install browsex
npx clawhub@latest install ontology
npx clawhub@latest install tavily-search
npx clawhub@latest install summarize
# optional
npx clawhub@latest install wacli
```

---

## 6) One Practical Note for EC2 (Headless)

If you run `browsex` on EC2 headless, the skill notes you may need a virtual display (Xvfb) for browser automation. ([Termo][1])
So plan to install Xvfb (and any Playwright deps your OpenClaw browser tool uses).