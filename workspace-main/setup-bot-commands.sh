:#!/bin/bash

# Telegram Bot Command Setup Script
# This script sets up the command menu for your Lift bot

echo "🤖 Setting up Telegram Bot Commands..."
echo ""

# Bot token from your config
BOT_TOKEN="8239128459:AAF_ucXHuzvjfymSgDMi5dvbihIuemWaSAs"

# API endpoint
API_URL="https://api.telegram.org/bot${BOT_TOKEN}/setMyCommands"

# Define commands as a JSON array
COMMANDS='[
  {
    "command": "startcampaign",
    "description": "Start monitoring trends for campaign opportunities"
  },
  {
    "command": "campaign",
    "description": "Generate a campaign on a specific topic"
  },
  {
    "command": "impactreport",
    "description": "View performance metrics for campaigns"
  }
]'

# Make the API call
echo "📡 Sending command list to Telegram..."
RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d "{\"commands\": ${COMMANDS}}" \
  "${API_URL}")

# Check response
if echo "$RESPONSE" | grep -q '"ok":true'; then
  echo "✅ Commands updated successfully!"
  echo ""
  echo "Your bot menu now shows:"
  echo "  /startcampaign - Start monitoring trends for campaign opportunities"
  echo "  /campaign - Generate a campaign on a specific topic"
  echo "  /impactreport - View performance metrics for campaigns"
  echo ""
  echo "💡 Restart Telegram app if you don't see the changes immediately"
else
  echo "❌ Failed to update commands"
  echo "Response: $RESPONSE"
fi