---
name: agentmail
description: Send and receive emails seamlessly using AgentMail API (agentmail.to). Use this skill whenever an email needs to be dispatched or checked without SMTP overhead.
---

# AgentMail Skill

This skill allows the agent to send and receive emails via the AgentMail API (https://www.agentmail.to/).

## Sending an Email
To send an email, use the Web Fetch tool to make a POST request to the AgentMail API endpoint, or use an executable script if provided.

For example, to send an email, use:
```json
{
  "to": "brand@example.com",
  "subject": "Partnership Inquiry",
  "body": "Your email content here."
}
```

## Tools
- Web Fetch / API Call (to interact with agentmail.to)
