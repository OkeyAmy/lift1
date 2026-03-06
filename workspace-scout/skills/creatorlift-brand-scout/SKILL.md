---
name: creatorlift-brand-scout
description: Find brand partnership opportunities matching a creator's profile, score them, and output a ranked list. Use this skill when requested to find or scout brand opportunities.
---

# SKILL — CreatorLift Brand Scout

**Purpose:** Find brand partnership opportunities matching a creator's profile, score them, and output a ranked list.

## Instructions
1. Read the creator profile from `creators/[creator_id]/profile.json`.
2. Extract the `primary_niche` and `sdg_alignment`.
3. Use `browsex` or `tavily-search` (if available) to find recent brand campaigns in the creator's niche and aligned with their SDGs.
4. Filter out any brands listed in `memory/MEMORY.md` under the Cool-Down List.
5. Score the opportunities using the formula: `total = (sdg_score × 0.4) + (fit_score × 0.6)`. Ensure SDG scores align with the table in `memory/MEMORY.md`.
6. Output the top 20 opportunities to `creators/[creator_id]/brand_opportunities.json`.
7. Exit when complete. Do not initiate contact.

## Tools
- Browser
- Web Search
- File Read/Write