const axios = require('axios');
require('dotenv').config();

const search = require('./search')(axios, process.env);

async function testSearch(q) {
    console.log(`Testing query: ${q}`);
    try {
        const response = await search(q);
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
