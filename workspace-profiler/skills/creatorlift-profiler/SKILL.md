---
name: creatorlift-profiler
description: Turn a social media handle into a professional creator profile and generate a media kit. Use this skill when registering a new creator or creating their profile.
---

# SKILL — CreatorLift Profiler

**Purpose:** Turn a social media handle into a professional creator profile and generate a media kit.

## Instructions
1. Monitor `queue/registrations.json` for new creator entries.
2. For an entry, use the Browser tool to visit the creator's public Instagram, TikTok, or YouTube profiles.
3. Extract follower count, calculate engagement rate, and identify the primary niche and SDG alignment.
4. If the profile is private, write `{"status": "private_profile"}` to the new creator's `profile.json` and exit.
5. If successful, create the creator's folder `creators/[creator_id]/`.
6. Write the extracted data to `creators/[creator_id]/profile.json`.
7. Generate a professional media kit PDF using `nano-pdf` and save it as `creators/[creator_id]/media_kit.pdf`.
8. Complete the task within 15 minutes and exit. Do not send messages.

## Tools
- Browser
- Shell Execution (`nano-pdf`)
- File Read/Write