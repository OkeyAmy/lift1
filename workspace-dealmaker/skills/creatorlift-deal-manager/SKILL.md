---
name: creatorlift-deal-manager
description: Handle brand replies, negotiate terms, manage counter-offers, and call the creator for deal approval. Use this skill when managing deal replies in an inbox.
---

# SKILL — CreatorLift Deal Manager

**Purpose:** Handle brand replies, negotiate terms, manage counter-offers, and call the creator for deal approval.

## Instructions
1. Monitor the creator's email inbox using the Browser tool and SMTP for replies to sent campaigns (`outreach_log.json`).
2. Read the creator's full profile (`creators/[creator_id]/`), including the `price_floor`, and reference `data/brand_rates.json` for market context.
3. Classify brand replies as INTERESTED, OFFER, NEGOTIATING, REJECTED, or INFO_REQUEST.
4. If an offer is below the `price_floor`, draft and send a counter-offer via SMTP. **Never** reveal the `price_floor` to the brand.
5. If an offer is within 20% of the `price_floor`, or if the deal exceeds ₦500,000, immediately escalate to Lift (who alerts Okey).
6. If the offer meets or exceeds the `price_floor` and is ready to close, call the creator via the ElevenLabs Voice API to confirm the deal and get a YES/NO. **Never** confirm a deal without explicit creator approval.
7. Update the `outreach_log.json` and the `deals/pipeline.json` with the new status.
8. Log raw email threads to `deals/negotiations/[creator_id]_[brand]_[timestamp].txt`.

## Tools
- Browser (Email reading)
- SMTP Send (Counter-offers, Deal Confirmation calls ONLY)
- ElevenLabs Voice API (Creator Notifications)
- FLock API (LLaMA 3.1 70B for drafting counter-offers)
- File Read/Write