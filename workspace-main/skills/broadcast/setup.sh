:#!/bin/bash

# Quick Setup Script for Broadcast Skill
# Run this to automate the initial setup

echo "🚀 Broadcast Skill Quick Setup"
echo "================================"
echo ""

# Check if we're in the right directory
if [ ! -f "broadcast.js" ]; then
    echo "❌ Error: Please run this script from the broadcast skill directory"
    exit 1
fi

# Step 1: Install dependencies
echo "📦 Step 1: Installing dependencies..."
npm install
if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Step 2: Create necessary directories
echo "📁 Step 2: Creating directories..."
mkdir -p config logs templates
if [ $? -eq 0 ]; then
    echo "✅ Directories created"
else
    echo "❌ Failed to create directories"
    exit 1
fi

# Step 3: Check if config files exist
echo "🔧 Step 3: Checking configuration..."
if [ ! -f "config/recipients.json" ]; then
    echo "⚠️  recipients.json not found - creating template"
    cp config/recipients.example.json config/recipients.json 2>/dev/null || echo "⚠️  Please create config/recipients.json manually"
fi

# Step 4: Verify OpenClaw config
echo "⚙️  Step 4: Checking OpenClaw configuration..."
if [ -f "$HOME/.openclaw/openclaw.json" ]; then
    echo "✅ OpenClaw config found at ~/.openclaw/openclaw.json"
    echo ""
    echo "🔍 Please verify the broadcast section exists in your config:"
    echo "   Check for: tools.broadcast.email and tools.telegram.botToken"
else
    echo "❌ OpenClaw config not found"
    echo "   Expected at: ~/.openclaw/openclaw.json"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit config/recipients.json with your contacts"
echo "2. Add API credentials to ~/.openclaw/openclaw.json"
echo "3. Test with: node broadcast.js preview --template campaign-announcement"
echo "4. Run dry-run: node broadcast.js send --campaign test --channels telegram --dry-run"
echo ""
echo "📚 See SETUP.md for detailed instructions"