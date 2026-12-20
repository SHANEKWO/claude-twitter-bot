// Keep search credentials separate from the legacy rule-management scripts.
module.exports = function createSearch(axios, env) {
    const origin = env.TWITTER_SEARCH_ORIGIN?.trim();
    const key = env.TWITTER_SEARCH_KEY?.trim();
    if (Boolean(origin) !== Boolean(key)) {
        throw new Error('Set TWITTER_SEARCH_ORIGIN and TWITTER_SEARCH_KEY together');
    }

    const base = new URL(origin || 'https://api.twitterapi.io');
    if (base.protocol !== 'https:' || base.username || base.password || base.href !== base.origin + '/') {
        throw new Error('TWITTER_SEARCH_ORIGIN must be a bare HTTPS origin');
    }
    const apiKey = key || env.TWITTER_API_KEY;
    if (!apiKey) throw new Error('Missing Twitter search credentials');

    return query => axios.get(base.origin + '/twitter/tweet/advanced_search', {
        headers: { 'X-API-Key': apiKey },
        params: { query, queryType: 'Latest' },
        maxRedirects: 0,
        timeout: 20000
    });
};
