#!/usr/bin/env node

/**
 * X/Twitter API Integration for OpenClaw
 * Posts tweets using the X API v2
 */

const axios = require('axios');
const { readFileSync } = require('fs');

class XAPIClient {
  constructor(configPath = '/home/ubuntu/.openclaw/openclaw.json') {
    const config = JSON.parse(readFileSync(configPath, 'utf8'));
    const xConfig = config.tools?.social?.x || config.social?.x;
    
    if (!xConfig) {
      throw new Error('X API configuration not found in config file');
    }
    
    this.bearerToken = xConfig.bearerToken;
    this.consumerKey = xConfig.consumerKey;
    this.consumerSecret = xConfig.consumerSecret;
    this.baseURL = 'https://api.twitter.com/2';
    
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${this.bearerToken}`,
        'Content-Type': 'application/json',
      }
    });
  }

  /**
   * Post a tweet
   * @param {string} text - The tweet text (max 280 characters)
   * @returns {Promise<Object>} - Response from X API
   */
  async postTweet(text) {
    try {
      if (text.length > 280) {
        throw new Error('Tweet exceeds 280 character limit');
      }
      
      const response = await this.client.post('/tweets', {
        text: text
      });
      
      return {
        success: true,
        data: response.data,
        tweetId: response.data?.data?.id
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message,
        status: error.response?.status
      };
    }
  }

  /**
   * Get trending topics for a specific location
   * @param {string} locationId - WOEID (Where On Earth ID). US=23424977, UK=23424975, Worldwide=1
   * @returns {Promise<Object>} - Trending topics
   */
  async getTrendingTopics(locationId = '23424977') {
    try {
      // Note: This requires Elevated access on X API
      const response = await this.client.get(`/trends/place.json?id=${locationId}`);
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message,
        status: error.response?.status,
        message: 'Note: Getting trending topics requires X API Elevated access tier'
      };
    }
  }

  /**
   * Search for recent tweets
   * @param {string} query - Search query
   * @param {number} maxResults - Maximum results (10-100)
   * @returns {Promise<Object>} - Search results
   */
  async searchTweets(query, maxResults = 10) {
    try {
      const response = await this.client.get('/tweets/search/recent', {
        params: {
          query: query,
          'max_results': maxResults,
          'tweet.fields': 'public_metrics,created_at,author_id'
        }
      });
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message,
        status: error.response?.status
      };
    }
  }
}

// CLI Interface
if (require.main === module) {
  const command = process.argv[2];
  const args = process.argv.slice(3);
  
  const client = new XAPIClient();
  
  (async () => {
    switch (command) {
      case 'post':
        if (args.length === 0) {
          console.error('Usage: node x-api.js post "Your tweet text"');
          process.exit(1);
        }
        const result = await client.postTweet(args.join(' '));
        console.log(JSON.stringify(result, null, 2));
        break;
        
      case 'search':
        if (args.length === 0) {
          console.error('Usage: node x-api.js search "query" [maxResults]');
          process.exit(1);
        }
        const searchResult = await client.searchTweets(args[0], parseInt(args[1]) || 10);
        console.log(JSON.stringify(searchResult, null, 2));
        break;
        
      case 'trends':
        const trendsResult = await client.getTrendingTopics(args[0] || '23424977');
        console.log(JSON.stringify(trendsResult, null, 2));
        break;
        
      default:
        console.log('Usage:');
        console.log('  node x-api.js post "tweet text"     - Post a tweet');
        console.log('  node x-api.js search "query" [n]    - Search tweets');
        console.log('  node x-api.js trends [locationId]   - Get trending topics');
    }
  })();
}

module.exports = XAPIClient;