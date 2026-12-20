const axios = require('axios');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Optional: set TWITTER_SEARCH_ORIGIN (HTTPS host only) and TWITTER_SEARCH_KEY together.
const search = require('./search')(axios, process.env);
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error('Error: TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID must be set in .env');
    process.exit(1);
}

const LAST_ID_FILE = path.join(__dirname, 'last_id.txt');
const POLL_INTERVAL = 240000; // 4 minutes (240 seconds)
const SEARCH_QUERY = 'claude.ai/referral OR "claude.ai referral"';

// Helper to get last processed tweet ID
function getLastProcessedId() {
    try {
        if (fs.existsSync(LAST_ID_FILE)) {
            return fs.readFileSync(LAST_ID_FILE, 'utf8').trim();
        }
    } catch (e) {
        console.error('Error reading last_id.txt:', e.message);
    }
    return '0';
}

// Helper to save last processed tweet ID
function saveLastProcessedId(id) {
    try {
        fs.writeFileSync(LAST_ID_FILE, id, 'utf8');
    } catch (e) {
        console.error('Error writing last_id.txt:', e.message);
    }
}

// Helper to escape HTML characters
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function (m) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[m];
    });
}

// Function to send message to Telegram
async function sendTelegramNotification(tweet) {
    const userName = escapeHTML(tweet.author?.userName || 'unknown');
    const safeText = escapeHTML(tweet.text || '');
    const tweetUrl = `https://twitter.com/${userName}/status/${tweet.id}`;

    const message = `🚀 <b>New Claude Referral Found!</b>\n\n` +
        `👤 <b>User:</b> @${userName}\n` +
        `📝 <b>Tweet:</b> ${safeText}\n\n` +
        `🔗 <a href="${tweetUrl}">View Tweet</a>`;

    try {
        await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        });
        console.log(`Telegram notification sent for tweet ${tweet.id}`);
    } catch (error) {
        console.error('Error sending Telegram notification:', error.response ? JSON.stringify(error.response.data) : error.message);
    }
}

async function pollTweets() {
    console.log(`[${new Date().toLocaleTimeString()}] Searching for new tweets...`);

    const maxRetries = 3;
    const retryDelays = [5000, 10000, 15000]; // 5s, 10s, 15s

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const response = await search(SEARCH_QUERY);

            const tweets = response.data.tweets;
            if (!Array.isArray(tweets)) throw new Error('Search did not return a tweet list');
            console.log(`Found ${tweets.length} recent tweets.`);

            const lastId = getLastProcessedId();

            let newTweets = [];
            for (const tweet of tweets) {
                if (BigInt(tweet.id) > BigInt(lastId)) {
                    newTweets.push(tweet);
                }
            }

            if (newTweets.length > 0) {
                console.log(`Processing ${newTweets.length} NEW tweets...`);
                newTweets.reverse();

                for (const tweet of newTweets) {
                    await sendTelegramNotification(tweet);
                    saveLastProcessedId(tweet.id);
                }
            } else {
                console.log('No new tweets found since last scan.');
            }

            // Success - break out of retry loop
            return;

        } catch (error) {
            if (error.response?.status === 410) {
                console.error('Search endpoint retired (410). Configure a compatible search origin and key.');
                return;
            }
            const is500Error = error.response?.status === 500 ||
                error.response?.data?.message?.includes('Internal server error');

            if (is500Error && attempt < maxRetries) {
                const delay = retryDelays[attempt];
                console.log(`⚠️  API returned 500 error. Retrying in ${delay / 1000}s... (Attempt ${attempt + 1}/${maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                // Either not a 500 error, or we've exhausted retries
                console.error('Error during polling:', error.response?.status || error.message);
                if (is500Error) {
                    console.log('⏭️  Max retries reached. Will try again in next polling cycle.');
                }
                return;
            }
        }
    }
}

async function main() {
    console.log('====================================');
    console.log('   CLAUDE REFERRAL BOT (POLLING)   ');
    console.log('====================================');
    console.log(`Interval: ${POLL_INTERVAL / 1000}s`);
    console.log(`Query: ${SEARCH_QUERY}`);
    console.log('------------------------------------');

    // Initial run
    await pollTweets();

    // Start interval
    setInterval(pollTweets, POLL_INTERVAL);
}

main();
