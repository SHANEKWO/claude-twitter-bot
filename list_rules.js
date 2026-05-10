const axios = require('axios');
const fs = require('fs');
require('dotenv').config();

const TWITTER_API_KEY = process.env.TWITTER_API_KEY;
const GET_RULES_URL = 'https://api.twitterapi.io/oapi/tweet_filter/get_rules';

async function listRules() {
    try {
        const response = await axios.get(GET_RULES_URL, {
            headers: { 'X-API-Key': TWITTER_API_KEY }
        });
        fs.writeFileSync('rules_output.json', JSON.stringify(response.data, null, 2));
        console.log('Rules saved to rules_output.json');
    } catch (error) {
        console.error('Error fetching rules:', error.response ? error.response.data : error.message);
    }
}

listRules();
