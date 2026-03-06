# Broadcast Skill

Automatically distributes campaign content across multiple channels: WhatsApp groups, Email lists, and Telegram groups.

## Features

- **Multi-platform broadcasting**: WhatsApp, Email, Telegram
- **Campaign template support**: Automatically formats content for each platform
- **Delivery tracking**: Logs success/failure for each channel
- **Configurable recipient lists**: Manage groups and contacts via config files
- **Error handling**: Graceful failure with retry logic

## Configuration

### 1. Install Dependencies

```bash
cd ~/.openclaw/workspace-main/skills/broadcast
npm install
```

### 2. Configure Recipients

Edit `config/recipients.json`:

```json
{
  "whatsapp": {
    "groups": [
      {"name": "Climate Activists", "id": "1234567890-123456789@g.us"},
      {"name": "SDG Advocates", "id": "0987654321-098765432@g.us"}
    ]
  },
  "email": {
    "lists": [
      {"name": "NGO Partners", "addresses": ["partner1@ngo.org", "partner2@ngo.org"]}
    ]
  },
  "telegram": {
    "groups": [
      {"name": "Campaign Team", "chat_id": "-1001234567890"},
      {"name": "Volunteers", "chat_id": "-1000987654321"}
    ]
  }
}
```

### 3. Set API Credentials

Add to your `~/.openclaw/openclaw.json`:

```json
{
  "tools": {
    "broadcast": {
      "email": {
        "smtp": {
          "host": "smtp.gmail.com",
          "port": 587,
          "secure": false,
          "auth": {
            "user": "your-email@gmail.com",
            "pass": "your-app-password"
          }
        },
        "from": "Your Name <your-email@gmail.com>"
      },
      "whatsapp": {
        "provider": "whatsapp-business-api",
        "phoneNumberId": "your-phone-number-id",
        "accessToken": "your-access-token"
      }
    }
  }
}
```

## Usage

### From Command Line

```bash
# Broadcast a campaign
node broadcast.js --campaign climate-action --channels whatsapp,telegram,email

# Broadcast with custom message
node broadcast.js --message "Join our climate action webinar!" --channels telegram

# Preview without sending
node broadcast.js --campaign climate-action --dry-run
```

### From OpenClaw Agent

```javascript
// In your agent code
const broadcast = require('./broadcast');

await broadcast.send({
  campaign: 'climate-action',
  channels: ['whatsapp', 'telegram', 'email'],
  template: 'campaign-announcement'
});
```

## Templates

The skill includes pre-built templates for:

- **Campaign Announcement**: Full campaign content with CTAs
- **Quick Update**: Short message for urgent updates
- **Event Invitation**: For webinars, protests, meetings
- **Impact Report**: Share campaign results

Create custom templates in `templates/` directory using EJS syntax.

## Logging

All broadcasts are logged to:
- `logs/broadcasts.json` - Delivery status and timestamps
- `logs/errors.json` - Failed attempts with error details

## Security Notes

- Never commit `config/credentials.json` to version control
- Use environment variables for sensitive data
- WhatsApp Business API requires verified business account
- Email SMTP should use app-specific passwords, not main account password