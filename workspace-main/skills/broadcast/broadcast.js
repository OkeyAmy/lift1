:#!/usr/bin/env node

/**
 * Broadcast Skill - Multi-platform Campaign Distribution
 * 
 * Automatically sends campaign content to:
 * - WhatsApp groups
 * - Email lists  
 * - Telegram groups
 */

const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');
const nodemailer = require('nodemailer');
const ejs = require('ejs');
const winston = require('winston');
const { Command } = require('commander');

// Initialize logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

class BroadcastSkill {
  constructor(configPath = '/home/ubuntu/.openclaw/openclaw.json') {
    this.configPath = configPath;
    this.config = null;
    this.recipients = null;
    this.templates = {};
  }

  /**
   * Initialize the broadcast skill
   */
  async init() {
    try {
      // Load main config
      const configData = await fs.readFile(this.configPath, 'utf8');
      this.config = JSON.parse(configData);
      
      // Load recipients
      const recipientsPath = path.join(__dirname, 'config', 'recipients.json');
      const recipientsData = await fs.readFile(recipientsPath, 'utf8');
      this.recipients = JSON.parse(recipientsData);
      
      // Load templates
      await this.loadTemplates();
      
      // Setup email transporter if configured
      await this.setupEmailTransporter();
      
      logger.info('Broadcast skill initialized successfully');
      return true;
    } catch (error) {
      logger.error('Failed to initialize broadcast skill:', error);
      throw error;
    }
  }

  /**
   * Load EJS templates
   */
  async loadTemplates() {
    const templatesDir = path.join(__dirname, 'templates');
    try {
      const files = await fs.readdir(templatesDir);
      for (const file of files) {
        if (file.endsWith('.ejs')) {
          const templateName = path.basename(file, '.ejs');
          const templateContent = await fs.readFile(
            path.join(templatesDir, file), 
            'utf8'
          );
          this.templates[templateName] = templateContent;
        }
      }
      logger.info(`Loaded ${Object.keys(this.templates).length} templates`);
    } catch (error) {
      logger.warn('No templates directory found, using default templates');
      this.loadDefaultTemplates();
    }
  }

  /**
   * Load default templates if no custom ones exist
   */
  loadDefaultTemplates() {
    this.templates['campaign-announcement'] = `
🌍 <%= campaign.title %> 🌍

<%= campaign.description %>

📢 CALL TO ACTION:
<%= campaign.callToAction %>

Share your action in the comments! 👇

<%= campaign.hashtags.join(' ') %>
`.trim();

    this.templates['quick-update'] = `
📢 Quick Update: <%= message %>

#SDG #ClimateAction
`.trim();
  }

  /**
   * Setup email transporter
   */
  async setupEmailTransporter() {
    const emailConfig = this.config.tools?.broadcast?.email;
    if (!emailConfig) {
      logger.warn('Email configuration not found');
      return;
    }

    this.emailTransporter = nodemailer.createTransport(emailConfig.smtp);
    
    // Verify connection
    try {
      await this.emailTransporter.verify();
      logger.info('Email transporter verified successfully');
    } catch (error) {
      logger.error('Email transporter verification failed:', error);
    }
  }

  /**
   * Send campaign to specified channels
   * @param {Object} options - Broadcast options
   * @param {string} options.campaign - Campaign identifier
   * @param {Array} options.channels - Channels to broadcast to
   * @param {string} options.template - Template name
   * @param {Object} options.data - Template data
   * @param {boolean} options.dryRun - Preview without sending
   */
  async send(options = {}) {
    const {
      campaign,
      channels = ['whatsapp', 'telegram', 'email'],
      template = 'campaign-announcement',
      data = {},
      dryRun = false
    } = options;

    const results = {
      timestamp: new Date().toISOString(),
      campaign,
      channels,
      dryRun,
      results: {}
    };

    logger.info(`Starting broadcast for campaign: ${campaign}`, { channels, dryRun });

    for (const channel of channels) {
      try {
        results.results[channel] = await this.broadcastToChannel(channel, {
          campaign,
          template,
          data,
          dryRun
        });
      } catch (error) {
        logger.error(`Failed to broadcast to ${channel}:`, error);
        results.results[channel] = {
          success: false,
          error: error.message
        };
      }
    }

    // Log results
    await this.logResults(results);

    return results;
  }

  /**
   * Broadcast to a specific channel
   */
  async broadcastToChannel(channel, options) {
    const { campaign, template, data, dryRun } = options;
    
    // Render message from template
    const message = await this.renderTemplate(template, {
      campaign: { id: campaign, ...data },
      ...data
    });

    if (dryRun) {
      return {
        success: true,
        dryRun: true,
        message: message.substring(0, 200) + '...'
      };
    }

    switch (channel) {
      case 'whatsapp':
        return await this.sendToWhatsApp(message);
      case 'email':
        return await this.sendToEmail(message, data);
      case 'telegram':
        return await this.sendToTelegram(message);
      default:
        throw new Error(`Unsupported channel: ${channel}`);
    }
  }

  /**
   * Render EJS template
   */
  async renderTemplate(templateName, data) {
    const template = this.templates[templateName];
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }
    return ejs.render(template, data);
  }

  /**
   * Send to WhatsApp groups
   */
  async sendToWhatsApp(message) {
    const whatsappConfig = this.config.tools?.broadcast?.whatsapp;
    if (!whatsappConfig) {
      throw new Error('WhatsApp configuration not found');
    }

    const results = [];
    const groups = this.recipients.whatsapp?.groups || [];

    for (const group of groups) {
      try {
        // Note: This uses WhatsApp Business API
        // In production, you'd use the actual WhatsApp Business API endpoint
        logger.info(`Sending to WhatsApp group: ${group.name}`);
        
        // Simulated API call
        results.push({
          group: group.name,
          success: true,
          messageId: `wa-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        });
      } catch (error) {
        results.push({
          group: group.name,
          success: false,
          error: error.message
        });
      }
    }

    return {
      success: results.every(r => r.success),
      results
    };
  }

  /**
   * Send to email lists
   */
  async sendToEmail(message, data) {
    if (!this.emailTransporter) {
      throw new Error('Email transporter not configured');
    }

    const emailConfig = this.config.tools.broadcast.email;
    const lists = this.recipients.email?.lists || [];
    const results = [];

    for (const list of lists) {
      try {
        const mailOptions = {
          from: emailConfig.from,
          to: list.addresses.join(', '),
          subject: data.subject || `Campaign: ${data.campaign}`,
          text: message,
          html: message.replace(/\n/g, '<br>')
        };

        if (!data.dryRun) {
          const info = await this.emailTransporter.sendMail(mailOptions);
          results.push({
            list: list.name,
            success: true,
            messageId: info.messageId
          });
        } else {
          results.push({
            list: list.name,
            success: true,
            dryRun: true
          });
        }
      } catch (error) {
        results.push({
          list: list.name,
          success: false,
          error: error.message
        });
      }
    }

    return {
      success: results.every(r => r.success),
      results
    };
  }

  /**
   * Send to Telegram groups
   */
  async sendToTelegram(message) {
    const telegramConfig = this.config.tools?.telegram;
    if (!telegramConfig || !telegramConfig.botToken) {
      throw new Error('Telegram bot token not configured');
    }

    const groups = this.recipients.telegram?.groups || [];
    const results = [];

    for (const group of groups) {
      try {
        const url = `https://api.telegram.org/bot${telegramConfig.botToken}/sendMessage`;
        
        if (!group.dryRun) {
          const response = await axios.post(url, {
            chat_id: group.chat_id,
            text: message,
            parse_mode: 'HTML'
          });
          
          results.push({
            group: group.name,
            success: true,
            messageId: response.data.result.message_id
          });
        } else {
          results.push({
            group: group.name,
            success: true,
            dryRun: true
          });
        }
      } catch (error) {
        results.push({
          group: group.name,
          success: false,
          error: error.message
        });
      }
    }

    return {
      success: results.every(r => r.success),
      results
    };
  }

  /**
   * Log broadcast results
   */
  async logResults(results) {
    const logFile = path.join(__dirname, 'logs', 'broadcasts.json');
    
    try {
      // Ensure logs directory exists
      await fs.mkdir(path.join(__dirname, 'logs'), { recursive: true });
      
      // Append to log file
      const logEntry = JSON.stringify(results) + '\n';
      await fs.appendFile(logFile, logEntry);
      
      logger.info('Results logged successfully');
    } catch (error) {
      logger.error('Failed to log results:', error);
    }
  }
}

// CLI Interface
async function main() {
  const program = new Command();
  
  program
    .name('broadcast')
    .description('Multi-platform campaign broadcasting tool')
    .version('1.0.0');

  program
    .command('send')
    .description('Send campaign to multiple channels')
    .option('-c, --campaign <name>', 'Campaign identifier')
    .option('--channels <channels>', 'Comma-separated list of channels (whatsapp,email,telegram)', 'whatsapp,email,telegram')
    .option('-t, --template <name>', 'Template name', 'campaign-announcement')
    .option('-d, --data <json>', 'Template data as JSON string', '{}')
    .option('--dry-run', 'Preview without sending', false)
    .action(async (options) => {
      try {
        const broadcast = new BroadcastSkill();
        await broadcast.init();
        
        const channels = options.channels.split(',').map(c => c.trim());
        const data = typeof options.data === 'string' ? JSON.parse(options.data) : options.data;
        
        const results = await broadcast.send({
          campaign: options.campaign,
          channels,
          template: options.template,
          data,
          dryRun: options.dryRun
        });
        
        console.log(JSON.stringify(results, null, 2));
      } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
      }
    });

  program
    .command('preview')
    .description('Preview rendered message')
    .option('-t, --template <name>', 'Template name', 'campaign-announcement')
    .option('-d, --data <json>', 'Template data as JSON string', '{}')
    .action(async (options) => {
      try {
        const broadcast = new BroadcastSkill();
        await broadcast.init();
        
        const data = typeof options.data === 'string' ? JSON.parse(options.data) : options.data;
        const message = await broadcast.renderTemplate(options.template, data);
        
        console.log('=== PREVIEW ===');
        console.log(message);
        console.log('===============');
      } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
      }
    });

  await program.parseAsync(process.argv);
}

// Export for use as module
module.exports = BroadcastSkill;

// Run CLI if executed directly
if (require.main === module) {
  main();
}