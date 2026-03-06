---
name: creatorlift-performance
description: Measure campaign metrics, report them to the brand, and update the creator's media kit. Use this skill to track live campaigns.
---

# SKILL — CreatorLift Performance Tracker

**Purpose:** Measure campaign metrics, report them to the brand, and update the creator's media kit.

## Instructions
1. Monitor `deals/active_campaigns.json` for live campaigns. Filter out campaigns that have not been live for 48-168 hours.
2. Read the creator's baseline engagement from `creators/[creator_id]/profile.json`.
3. For each active campaign, use the Browser tool to visit the public post URLs. Extract metrics (likes, comments, shares, views) and compare them to the baseline to classify performance.
4. Generate a campaign performance PDF using `nano-pdf` and write it to `deals/campaign_performance.json`.
5. Update the creator's media kit PDF with the new metrics and save it to `creators/[creator_id]/media_kit.pdf`. DO NOT recreate the media kit from scratch.
6. Send the performance report to the brand via SMTP and notify the creator via WhatsApp.
7. If the performance tier is Strong or Exceptional, recommend adding the brand to the re-pitch list.

## Tools
- Browser (Public post URL parsing)
- Shell Execution (`nano-pdf`)
- SMTP Send (Performance Reports)
- WhatsApp (Creator Notifications)
- File Read/Write