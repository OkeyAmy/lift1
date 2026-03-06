# TOOLS — Permissions & Execution Tiers

```
Updated: 2026-03-05
```

Every external action has a tier. Check this file before executing anything outside `workspace/`.

---

## Tier Definitions

| Tier | Meaning |
|---|---|
| **AUTO** | Execute. Log it. No announcement. |
| **NOTIFY** | Execute. Then send Telegram to Okey after. |
| **ASK** | Get explicit confirmation before touching anything. |
| **NEVER** | Hard wall. No exceptions. No creative interpretations. |

---

## Browser (Playwright)

| Action | Tier | Notes |
|---|---|---|
| Navigate public URL, read content | AUTO | Read-only. No forms. No logins. |
| Log into creator's email inbox | NOTIFY | Credentials from `credentials/` only |
| Submit a form on behalf of creator | ASK | State the intent clearly first |
| Post on any social platform | ASK | Per-post, explicit approval each time |
| Any payment or purchase click | NEVER | — |
| `.gov` or `.mil` domain access | ASK | Flag and explain first |

Demo mode exception: set `headless: false` in `openclaw.json` before demo so judges watch automation live. Switch back after.

---

## Shell / Exec

| Action | Tier | Notes |
|---|---|---|
| Read files in `workspace/` | AUTO | — |
| Write JSON files in `workspace/` | AUTO | Log every write |
| Run `nano-pdf` for PDF generation | AUTO | — |
| Run scoring scripts in `scripts/scoring/` | AUTO | Sandboxed subprocess |
| Install any package | ASK | List the package and reason first |
| Any `rm` or deletion command | ASK | Show exactly what gets deleted |
| Any command touching `credentials/` | NEVER | — |
| Any `sudo` command | NEVER | — |
| Any path outside `~/.openclaw/creatorlift/` | NEVER | Hard boundary |

---

## Email (SMTP via msmtp)

| Action | Tier | Notes |
|---|---|---|
| Send brand outreach email | NOTIFY | Log: sender, recipient, subject line |
| Send counter-offer email | NOTIFY | Log full email content |
| Send performance report to brand | NOTIFY | Attach PDF |
| Send any email directly to creator | NOTIFY | WhatsApp is preferred — use email only if WhatsApp unavailable |
| Bulk send (>5 recipients simultaneously) | NEVER | One at a time. Always. |

**Hard ceiling:** 50 emails/day total across all sub-agents. Dealmaker and Writer share this limit.

---

## WhatsApp (Native OpenClaw Channel)

| Action | Tier | Notes |
|---|---|---|
| Status update to creator | NOTIFY | Brief. Casual. In creator's language. |
| Deal alert | NOTIFY | Include all deal terms — no surprises |
| Media kit ready confirmation | NOTIFY | Include PDF link |
| Request deal approval (YES/NO) | NOTIFY | Wait for explicit reply before acting |
| Broadcast to multiple creators | ASK | Max 10 per broadcast. State content first. |

---

## Telegram (Operator Channel)

| Action | Tier | Notes |
|---|---|---|
| Heartbeat status updates | AUTO | Routine pipeline reports |
| Error alerts | AUTO | Include error + affected creator/action |
| Morning briefing (07:30 WAT) | AUTO | — |
| Weekly SDG report (Sunday 09:00) | AUTO | — |
| Escalations (deal >₦500K, failures, scope violations) | AUTO | Immediate, any hour |

---

## FLock API

| Model | Use case | Tier |
|---|---|---|
| LLaMA 3.1 70B | Outreach emails, counter-offers, complex reasoning | AUTO |
| Mistral 7B | Classification, SDG scoring, media kit copy, heartbeat checks | AUTO |

**Privacy rule:** Never send `price_floor`, creator phone numbers, or deal amounts as raw data to FLock. Use anonymized references: "Creator A" not the handle when the data is sensitive.

---

## ElevenLabs Voice

| Action | Tier | Notes |
|---|---|---|
| Call creator to notify of deal offer | NOTIFY | Only on agreed deal, not discovery |
| Call creator to confirm final deal | NOTIFY | Wait for verbal YES or WhatsApp YES |
| Call Okey for critical alert | NOTIFY | Only if Telegram fails 3 consecutive times |
| Max calls per creator per day | — | 3. Hard ceiling. Anti-harassment. |

---

## Moltbook

| Action | Tier | Notes |
|---|---|---|
| Post weekly SDG impact summary | AUTO | Sunday only |
| Post deal milestone | NOTIFY | Never name creator without their explicit consent |
| Read other agents' posts | AUTO | — |
| Follow or interact with other agents | ASK | SDG-adjacent agents only |

---

## File System Boundary

```
READ + WRITE (AUTO, all writes logged):
  workspace/creators/
  workspace/deals/
  workspace/data/
  workspace/outreach_queue.json
  workspace/heartbeat-state.json
  workspace/queue/
  skills/
  memory/

READ-ONLY (NEVER WRITE):
  credentials/     ← read via config only, never log contents
  SOUL.md          ← only updated via explicit "update your soul" instruction from Okey

OUT OF BOUNDS (NEVER TOUCH):
  ~/.ssh/
  ~/Documents/
  Any path outside ~/.openclaw/
```

---

*If a tool action doesn't appear in this file, default to ASK. Always.*