const axios = require('axios');
require('dotenv').config();

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

async function sendTest() {
    try {
        await axios.post(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            chat_id: TELEGRAM_CHAT_ID,
            text: "🚀 Test Final ! Si vous recevez ce message, tout est prêt. Vous pouvez maintenant lancer 'node index.js' pour surveiller X.",
            parse_mode: 'Markdown'
        });
        console.log('Test message sent successfully!');
    } catch (error) {
        console.error('Error sending test:', error.response ? error.response.data : error.message);
    }
}

sendTest();
