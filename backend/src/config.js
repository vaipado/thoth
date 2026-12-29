require('dotenv').config();

const toList = (value) =>
    (value || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

const parseTrustProxy = (value) => {
    const parsed = Number.parseInt(value, 10);
    return parsed > 0 ? parsed : 0;
};

module.exports = {
    port: Number(process.env.PORT) || 5000,
    isProduction: process.env.NODE_ENV === 'production',
    trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
    // Origens permitidas no CORS. Vazio libera em dev e bloqueia em produção.
    corsOrigins: toList(process.env.CORS_ORIGINS),
    // A CheapShark pede um User-Agent identificável. Configure no .env (não versionado).
    userAgent: process.env.USER_AGENT || 'Thoth/1.0',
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