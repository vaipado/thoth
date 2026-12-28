const axios = require('axios');
const config = require('../config');

const api = axios.create({
    baseURL: 'https://www.cheapshark.com/api/1.0',
    timeout: config.upstreamTimeoutMs,
    headers: {
        'User-Agent': config.userAgent,
    },
});

module.exports = api;
