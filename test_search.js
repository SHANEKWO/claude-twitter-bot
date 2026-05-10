const axios = require('axios');
require('dotenv').config();

const TWITTER_API_KEY = process.env.TWITTER_API_KEY;
const SEARCH_URL = 'https://api.twitterapi.io/twitter/tweet/advanced_search';

async function testSearch(q) {
    console.log(`Testing query: ${q}`);
    try {
        const response = await axios.get(SEARCH_URL, {
            headers: { 'X-API-Key': TWITTER_API_KEY },
            params: {
                query: q,
                queryType: 'Latest'
            }
        });
        console.log(`Success! Found ${response.data.tweets?.length || 0} tweets.`);
    } catch (error) {
        console.error(`Failed: ${error.message} - ${JSON.stringify(error.response?.data)}`);
    }
}

async function run() {
    await testSearch('claude.ai/referral');
    await testSearch('claude.ai referral');
    await testSearch('claude.ai/referral OR "claude.ai referral"');
}

run();
