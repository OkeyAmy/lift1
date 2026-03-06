:#!/usr/bin/env node

/**
 * Campaign Broadcast Integration
 * 
 * This script integrates with the Lift agent to automatically broadcast
 * campaigns after they're created.
 */

const BroadcastSkill = require('./broadcast');

class CampaignBroadcaster {
  constructor() {
    this.broadcast = null;
  }

  /**
   * Initialize the broadcaster
   */
  async init() {
    this.broadcast = new BroadcastSkill();
    await this.broadcast.init();
    console.log('✅ Campaign broadcaster initialized');
  }

  /**
   * Broadcast a campaign that was just created
   * @param {Object} campaign - Campaign data from Lift agent
   */
  async broadcastCampaign(campaign) {
    console.log(`📡 Broadcasting campaign: ${campaign.title}`);
    
    // Prepare template data
    const templateData = {
      campaign: {
        title: campaign.title,
        description: campaign.description,
        callToAction: campaign.callToAction,
        hashtags: campaign.hashtags || []
      },
      subject: campaign.emailSubject || `New Campaign: ${campaign.title}`
    };

    try {
      const results = await this.broadcast.send({
        campaign: campaign.id || campaign.title.toLowerCase().replace(/\s+/g, '-'),
        channels: campaign.channels || ['telegram', 'whatsapp', 'email'],
        template: 'campaign-announcement',
        data: templateData,
        dryRun: campaign.dryRun || false
      });

      console.log('✅ Broadcast completed');
      console.log(JSON.stringify(results, null, 2));
      
      return results;
    } catch (error) {
      console.error('❌ Broadcast failed:', error.message);
      throw error;
    }
  }

  /**
   * Preview a campaign before broadcasting
   */
  async previewCampaign(campaign) {
    const templateData = {
      campaign: {
        title: campaign.title,
        description: campaign.description,
        callToAction: campaign.callToAction,
        hashtags: campaign.hashtags || []
      }
    };

    const message = await this.broadcast.renderTemplate('campaign-announcement', templateData);
    
    console.log('\n=== CAMPAIGN PREVIEW ===');
    console.log(message);
    console.log('========================\n');
    
    return message;
  }
}

// CLI for testing
async function main() {
  const broadcaster = new CampaignBroadcaster();
  await broadcaster.init();

  // Example campaign
  const exampleCampaign = {
    id: 'climate-action-2024',
    title: 'Climate Action Now',
    description: 'Join our global movement for climate action. Every voice matters!',
    callToAction: 'Share one action you\'re taking and tag 3 friends',
    hashtags: ['#ClimateAction', '#SDG13', '#ActNow'],
    channels: ['telegram', 'whatsapp'],
    dryRun: process.argv.includes('--dry-run')
  };

  if (process.argv.includes('--preview')) {
    await broadcaster.previewCampaign(exampleCampaign);
  } else {
    await broadcaster.broadcastCampaign(exampleCampaign);
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = CampaignBroadcaster;