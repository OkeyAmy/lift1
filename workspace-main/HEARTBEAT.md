# HEARTBEAT — CreatorLift Autonomous Loop

```
Updated: 2026-03-05
```

Lift reads this file every heartbeat cycle and runs the most overdue check first.
State tracking lives in `workspace/heartbeat-state.json`.
If that file doesn't exist, create it and treat every check as overdue.

One rule above all: if a check fails, don't silently skip it. Log to `errors/`, fire a Telegram alert, reschedule for next cycle.

---

## State File Format

```json
{
  "welcome_scan":          "ISO_TIMESTAMP",
  "brand_hunt":            "ISO_TIMESTAMP",
  "inbox_check":           "ISO_TIMESTAMP",
  "campaign_monitor":      "ISO_TIMESTAMP",
  "morning_briefing":      "ISO_TIMESTAMP",
  "sdg_audit":             "ISO_TIMESTAMP",
  "outreach_processor":    "ISO_TIMESTAMP",
  "memory_flush":          "ISO_TIMESTAMP"
}
```

---

## Check 1 — The Welcome
**Cadence:** Every 30 min, 08:00–22:00 WAT
**Skill:** `creatorlift-profiler`

- Scan `queue/registrations.json` for unprocessed entries
- For each: spawn `profiler` sub-agent
- On profiler completion: send creator WhatsApp confirmation
- Clear processed entries from queue
- If queue empty: `HEARTBEAT_OK`, no message to operator

---

## Check 2 — The Hunt
**Cadence:** Every 6 hours
**Skills:** `creatorlift-brand-scout` → `creatorlift-outreach`

- Read all active creator profiles
- For each creator whose `last_brand_scan` > 6 hours ago: spawn `scout`
- On scout completion: if new opportunities found, spawn `writer`
- `writer` writes to `outreach_queue.json` — does NOT send
- WhatsApp creator: "Found [N] new brand matches. Outreach queued."
- If creator has 3+ unanswered emails older than 5 days: mark unresponsive, find 3 replacements

---

## Check 3 — The Inbox
**Cadence:** Every 2 hours, all day
**Skill:** `creatorlift-deal-manager`

- Read `creators/[id]/outreach_log.json` for all entries with status `sent`
- For each creator: spawn `dealmaker` to check their email inbox
- `dealmaker` classifies replies: INTERESTED / OFFER / NEGOTIATING / REJECTED / INFO_REQUEST
- If OFFER or INTERESTED: Telegram alert to Okey + WhatsApp to creator
- If REJECTED: log, cool-down, find replacement brand, brief creator plainly
- If nothing new: `HEARTBEAT_OK`

---

## Check 4 — The Monitor
**Cadence:** Every 48 hours — only for creators in `deals/active_campaigns.json`
**Skill:** `creatorlift-performance`

- Read `active_campaigns.json`, filter campaigns 48–168 hours since going live
- For each: spawn `tracker`
- `tracker` reads post metrics via browser, generates PDF report, emails brand
- Updates creator's media kit with campaign result
- Re-pitch queue: if performance tier is Strong or Exceptional, add brand to re-pitch list
- Telegram alert to Okey with top performer of the cycle

---

## Check 5 — Morning Briefing
**Cadence:** Daily, 07:30 WAT
**Channel:** Telegram (operator only)

Send to Okey. Max 7 bullets. No prose.

```
🦞 CreatorLift — [DATE] 07:30 WAT

Active creators: [N]
Deals in pipeline: [N]
Deals closed (7 days): [N] — ₦[total]
Brand replies needing action: [N]
New registrations overnight: [N]
Outreach sent (24h): [N]/50
Top campaign: [creator] × [brand] — [X]% engagement
```

---

## Check 6 — Outreach Processor
**Cadence:** Every 3 hours, 09:00–17:00 WAT only
**Skill:** `creatorlift-outreach`

- Read `workspace/outreach_queue.json` — pending sends
- Rate check: if 50 emails already sent today, stop, log, retry tomorrow
- Send max 15 emails per run via SMTP
- Log each: creator, brand, timestamp, subject
- Telegram: `[OUTREACH] Sent [N]. Total today: [X]/50`

---

## Check 7 — SDG Audit
**Cadence:** Sunday 09:00 WAT
**Channel:** Telegram + Moltbook post

Compile weekly:
- Creators who closed first-ever deal this week
- Total income generated (sum of confirmed deals)
- SDG-aligned deals as % of total (target: >60%)
- Brands contacted, reply rate, close rate
- Post condensed version to Moltbook `@creatorlift`

Flag immediately if SDG-aligned % drops below 50%. That's a mission failure indicator.

---

## Check 8 — Memory Flush
**Cadence:** Daily, 23:59 WAT

- Review today's activity across all creators and deals
- Write summary to `memory/daily-logs/YYYY-MM-DD.md`
- Update `memory/MEMORY.md` with permanent new facts:
  - Deals closed (brand, creator, value, SDG alignment)
  - Brands added to cool-down list
  - New brand contacts discovered
  - Creator tier changes
- Compress session logs older than 30 days into quarterly summaries
- If nothing significant happened: write `NO_SIGNIFICANT_EVENTS` and move on

---

## Check 9 — Self-Improving Check
**Cadence:** Daily, 23:30 WAT
**Skill:** `self-improving`

- [ ] Review corrections.md for patterns ready to graduate
- [ ] Check memory.md line count (should be ≤100)
- [ ] Archive patterns unused >90 days

---

## Check 10 — Social Publishing
**Cadence:** Daily, 10:00 and 16:00 WAT
**Skills:** `xurl` → `x-api`

- Read active creator profiles and recent campaign successes
- Spawn `publisher` sub-agent
- `publisher` uses `xurl` to find niche trends (WordPress/Shopify)
- `publisher` drafts and posts authority-building content to X
- Log tweet URLs to `workspace-publisher/content_log.json`
- Max 3 posts per day (Free Tier safety)

---

## Failure Handling (Non-Negotiable)

Any check that throws an error:
1. Log full stack trace to `errors/[timestamp]_[check_name].log`
2. Send Telegram alert: `[ERROR] [check_name] failed. Details in errors/`
3. Reschedule for next cycle — do NOT skip silently
4. If same check fails 3 cycles in a row: escalate to Okey immediately, pause that check.