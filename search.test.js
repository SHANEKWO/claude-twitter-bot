const test = require('node:test');
const assert = require('node:assert/strict');
const createSearch = require('./search');
const client = { get: (url, options) => ({ url, ...options }) };
const old = { TWITTER_API_KEY: 'legacy' };
const pair = { TWITTER_SEARCH_ORIGIN: 'https://search.example/', TWITTER_SEARCH_KEY: 'new' };

test('polling and the search probe use the new key only on the selected host', () => {
    const req = createSearch(client, { ...old, ...pair })('a OR "b"');
    assert.equal(req.url, 'https://search.example/twitter/tweet/advanced_search');
    assert.deepEqual(req.params, { query: 'a OR "b"', queryType: 'Latest' });
    assert.equal(req.headers['X-API-Key'], 'new');
    assert.equal(req.maxRedirects, 0);
});

test('legacy setup remains scoped to the old host', () => {
    const req = createSearch(client, old)('x');
    assert.equal(new URL(req.url).hostname, 'api.twitterapi.io');
    assert.equal(req.headers['X-API-Key'], 'legacy');
});

test('partial configuration never borrows the other key or host', () => {
    assert.throws(() => createSearch(client, { ...old, TWITTER_SEARCH_ORIGIN: pair.TWITTER_SEARCH_ORIGIN }), /together/);
    assert.throws(() => createSearch(client, { ...old, TWITTER_SEARCH_KEY: 'new' }), /together/);
});

test('reject credentials in URLs, insecure hosts and paths before polling', () => {
    for (const origin of ['http://search.example', 'https://me@search.example', 'https://search.example/path']) {
        assert.throws(() => createSearch(client, { ...pair, TWITTER_SEARCH_ORIGIN: origin }), /HTTPS/);
    }
});
