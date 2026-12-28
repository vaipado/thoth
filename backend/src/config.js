require('dotenv').config();

const toList = (value) =>
    (value || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

module.exports = {
    port: Number(process.env.PORT) || 5000,
    // Origens permitidas no CORS. Vazio = libera qualquer origem (apenas para desenvolvimento).
    corsOrigins: toList(process.env.CORS_ORIGINS),
    // A CheapShark pede um User-Agent identificável. Configure no .env (não versionado).
    userAgent: process.env.USER_AGENT || 'gameDealTracker/1.0',
    upstreamTimeoutMs: Number(process.env.UPSTREAM_TIMEOUT_MS) || 10000,
    rateLimit: {
        windowMs: 60 * 1000,
        max: Number(process.env.RATE_LIMIT_PER_MINUTE) || 120,
    },
    cacheTtl: {
        deals: 5 * 60 * 1000,
        games: 5 * 60 * 1000,
        stores: 24 * 60 * 60 * 1000,
        storeLinks: 60 * 60 * 1000,
    },
};
