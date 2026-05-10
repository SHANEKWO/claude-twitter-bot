const axios = require('axios');
require('dotenv').config();

const TWITTER_API_KEY = process.env.TWITTER_API_KEY;
const GET_RULES_URL = 'https://api.twitterapi.io/oapi/tweet_filter/get_rules';
const DELETE_RULE_URL = 'https://api.twitterapi.io/oapi/tweet_filter/delete_rule';

async function resetRules() {
    try {
        console.log('Fetching current rules...');
        const response = await axios.get(GET_RULES_URL, {
            headers: { 'X-API-Key': TWITTER_API_KEY }
        });

        const rules = response.data.rules || [];
        if (rules.length === 0) {
            console.log('No rules found to delete.');
            return;
        }

        console.log(`Found ${rules.length} rules. Deleting all...`);
        for (const rule of rules) {
            console.log(`Deleting rule: ${rule.rule_id} (${rule.value})...`);
            await axios.delete(DELETE_RULE_URL, {
                headers: { 'X-API-Key': TWITTER_API_KEY },
                data: { rule_id: rule.rule_id }
            });
        }
        console.log('All rules deleted successfully.');
    } catch (error) {
        console.error('Error resetting rules:', error.response ? JSON.stringify(error.response.data) : error.message);
    }
}

resetRules();
