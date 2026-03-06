# 🚀 Broadcast Skill Setup Guide

This guide will help you set up automatic broadcasting to WhatsApp groups, Email lists, and Telegram groups after campaigns are created.

## 📝 **STEP 1: Install the Skill**

```bash
cd ~/.openclaw/workspace-main/skills
git clone https://github.com/yourusername/broadcast-skill.git broadcast
cd broadcast
npm install
```

Or if you've already created the files:

```bash
cd ~/.openclaw/workspace-main/skills/broadcast
npm install
```

This installs: axios, nodemailer, ejs, winston, commander

---

## 🔧 **STEP 2: Configure API Credentials**

Edit your main OpenClaw config file:

```bash
nano ~/.openclaw/openclaw.json
```

Add this section:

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
            "pass": "YOUR_APP_PASSWORD"
          }
        },
        "from": "Your Name <your-email@gmail.com>"
      },
      "whatsapp": {
        "provider": "whatsapp-business-api",
        "phoneNumberId": "YOUR_PHONE_NUMBER_ID",
        "accessToken": "YOUR_ACCESS_TOKEN"
      }
    },
    "telegram": {
      "botToken": "YOUR_BOT_TOKEN"
    }
  }
}
```

### **Get Your Credentials:**

**For Email (Gmail):**
1. Go to https://myaccount.google.com/apppasswords
2. Generate an App Password (not your regular password)
3. Use that in the SMTP config

**For WhatsApp:**
1. Apply for WhatsApp Business API: https://developers.facebook.com/docs/whatsapp
2. Get approved and get your Phone Number ID and Access Token
3. Or use a service like Twilio, 360Dialog, or WATI

**For Telegram:**
1. Message @BotFather on Telegram
2. Create a new bot and get the token
3. Add the bot to your groups as an admin

---

## 👥 **STEP 3: Add Recipients**

Edit the recipients file:

```bash
nano ~/.openclaw/workspace-main/skills/broadcast/config/recipients.json
```

Add your WhatsApp groups, email lists, and Telegram groups:

```json
{
  "whatsapp": {
    "groups": [
      {
        "name": "Climate Activists",
        "id": "1234567890-123456789@g.us"
      },
      {
        "name": "SDG Advocates",
        "id": "0987654321-098765432@g.us"
      }
    ]
  },
  "email": {
    "lists": [
      {
        "name": "NGO Partners",
        "addresses": ["partner1@ngo.org", "partner2@org.com"]
      },
      {
        "name": "Volunteers",
        "addresses": ["volunteer1@email.com", "volunteer2@email.com"]
      }
    ]
  },
  "telegram": {
    "groups": [
      {
        "name": "Campaign Team",
        "chat_id": "-1001234567890"
      },
      {
        "name": "General Supporters",
        "chat_id": "-1000987654321"
      }
    ]
  }
}
```

**To get Telegram Group IDs:**
1. Add @getmyid_bot to your group
2. Send a message in the group
3. The bot will reply with the chat ID (includes -100 prefix)

**To get WhatsApp Group IDs:**
- Use WhatsApp Business API dashboard
- Or use a service like WATI that provides group management

---

## 🧪 **STEP 4: Test the Setup**

### **Test 1: Check Configuration**

```bash
cd ~/.openclaw/workspace-main/skills/broadcast
node broadcast.js preview --template campaign-announcement --data '{"campaign": {"title": "Test Campaign", "description": "This is a test", "callToAction": "Join us!", "hashtags": ["#Test", "#SDG"]}}'
```

You should see a preview of the message.

### **Test 2: Dry Run Broadcast**

```bash
node broadcast.js send --campaign test-campaign --channels telegram --dry-run --data '{"campaign": {"title": "Test Campaign", "description": "Test description", "callToAction": "Test CTA", "hashtags": ["#Test"]}}'
```

This will show you what WOULD be sent without actually sending.

### **Test 3: Send Test Message**

```bash
node broadcast.js send --campaign test-campaign --channels telegram --data '{"campaign": {"title": "Test Campaign", "description": "Test description", "callToAction": "Test CTA", "hashtags": ["#Test"]}}'
```

**Start with just Telegram** - it's the easiest to test!

---

## 🔗 **STEP 5: Integrate with Lift Agent**

Add this function to your Lift agent code:

```javascript
const CampaignBroadcaster = require('./skills/broadcast/campaign-broadcaster');

async function broadcastCreatedCampaign(campaignData) {
  try {
    const broadcaster = new CampaignBroadcaster();
    await broadcaster.init();
    
    // Preview first (optional)
    await broadcaster.previewCampaign(campaignData);
    
    // Then broadcast
    const results = await broadcaster.broadcastCampaign(campaignData);
    
    // Log results
    console.log('Broadcast results:', results);
    
    return results;
  } catch (error) {
    console.error('Broadcast failed:', error);
    throw error;
  }
}

// Use it after creating a campaign
const campaign = {
  id: 'climate-action-march',
  title: 'Climate Action March',
  description: 'Join our global climate march this Friday!',
  callToAction: 'RSVP and bring 3 friends',
  hashtags: ['#ClimateMarch', '#SDG13'],
  channels: ['telegram', 'whatsapp', 'email']
};

await broadcastCreatedCampaign(campaign);
```

---

## 📱 **STEP 6: Use in OpenClaw Agent**

When your agent creates a campaign and the user approves it, automatically broadcast:

```javascript
// After user approves campaign
if (userApproval === 'approve') {
  await broadcastCreatedCampaign(createdCampaign);
  await message.send({
    action: 'send',
    message: `✅ Campaign "${createdCampaign.title}" created and broadcasted to ${channels.length} channels!`
  });
}
```

---

## 🛠️ **Troubleshooting**

**Problem: "Email transporter verification failed"**
- Solution: Check your Gmail App Password is correct
- Solution: Make sure 2FA is enabled on your Google account

**Problem: "Telegram bot token not configured"**
- Solution: Add your bot token to openclaw.json
- Solution: Make sure bot is added to groups as admin

**Problem: "WhatsApp configuration not found"**
- Solution: WhatsApp API setup is complex - start with Telegram first
- Solution: Consider using a service like Twilio or WATI

**Problem: "Template not found"**
- Solution: Create the templates directory: `mkdir -p templates/`
- Solution: Or use the built-in default templates

---

## 🎉 **STEP 7: You're Ready!**

Once you've completed these steps, your Lift agent will be able to:

1. Create a campaign
2. Get user approval  
3. **Automatically broadcast** to all configured channels
4. Log delivery status
5. Track engagement

**Test it end-to-end:**
1. Create a campaign: `/campaign climate action`
2. Review the content
3. Approve it
4. Watch it broadcast to all your channels!

---

## 📚 **Next Steps**

- Customize templates for your brand voice
- Add more recipient groups
- Set up automated scheduling
- Track campaign analytics
- Add more platforms (SMS, Discord, Slack, etc.)

Need help with any step? Just ask!