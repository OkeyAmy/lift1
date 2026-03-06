:#!/bin/bash

# Telegram Bot Command Setup Script for Lift Bot
# This script sets up the command menu with only Lift-specific commands

echo "🤖 Setting up Telegram Bot Commands for Lift..."
echo ""

# Bot token from your config
BOT_TOKEN="8239128459:AAF_ucXHuzvjfymSgDMi5dvbihIuemWaSAs"

# API endpoint
API_URL="https://api.telegram.org/bot${BOT_TOKEN}/setMyCommands"

# Define commands as a JSON array - ONLY the commands you want to show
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
  echo "Your bot menu now shows ONLY:"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "  /startcampaign"
  echo "    → Start monitoring trends for campaign opportunities"
  echo ""
  echo "  /campaign"
  echo "    → Generate a campaign on a specific topic"
  echo ""
  echo "  /impactreport"
  echo "    → View performance metrics for campaigns"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo ""
  echo "💡 Default commands have been REMOVED"
  echo ""
  echo "📱 What to do next:"
  echo "   1. Close and reopen Telegram app"
  echo "   2. Open chat with your bot"
  echo "   3. Tap the hamburger menu (≡)"
  echo "   4. You'll see ONLY these 3 commands!"
  echo ""
else
  echo "❌ Failed to update commands"
  echo "Response: $RESPONSE"
fi