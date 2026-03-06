---
name: creatorlift-outreach
description: Write personalized brand outreach emails based on a creator's profile and Scout's brand opportunities. Use this skill to draft outreach emails.
---

# SKILL — CreatorLift Outreach Writer

**Purpose:** Write personalized brand outreach emails based on a creator's profile and Scout's brand opportunities.

## Instructions
1. Read the creator's profile (`creators/[creator_id]/profile.json`) and the generated brand opportunities (`brand_opportunities.json`).
2. Consult the market rate benchmarks from `data/brand_rates.json` for context but **never** include the creator's price floor or any pricing in the outreach emails.
3. For each opportunity, use the Browser tool to visit the target brand's recent campaigns or news on their website to find **one specific fact** to include.
4. Generate an outreach email that connects the creator's specific content and audience (follower count and engagement rate) to the brand's specific marketing objectives.
5. Provide a specific collaboration idea. The email must be 180-250 words and well-structured.
6. Append the finalized drafts to `workspace/outreach_queue.json`.
7. DO NOT send the emails. Ensure the drafts meet all quality gates (brand fact, metrics, specific idea, length, NO PRICE FLOOR).

## Tools
- File Read/Write
- Browser
- FLock API (LLaMA 3.1 70B for generation, Mistral 7B for subject lines)