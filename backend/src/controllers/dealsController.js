const api = require('../services/api');
const config = require('../config');
const { cache } = require('../utils/cache');
const { sanitize, dealsRules, parseDealId } = require('../utils/validate');

exports.getDeals = async (req, res) => {
    const params = sanitize(req.query, dealsRules);
    const key = `deals:${JSON.stringify(params)}`;

    const { data, totalPages } = await cache.remember(key, config.cacheTtl.deals, async () => {
        const response = await api.get('/deals', { params });
        return {
            data: response.data,
            totalPages: Number(response.headers['x-total-page-count']) || null,
        };
    });

    if (totalPages) res.set('X-Total-Pages', String(totalPages));
    res.status(200).json(data);
};

const CHEAPSHARK_REDIRECT = 'https://www.cheapshark.com/redirect';

/** Aceita só http(s) e ignora links que apontem de volta para a própria CheapShark. */
function isStoreUrl(value) {
    try {
        const url = new URL(value);
        const host = url.hostname.toLowerCase();
        return (
            ['http:', 'https:'].includes(url.protocol) &&
            host !== 'cheapshark.com' &&
            !host.endsWith('.cheapshark.com')
        );
    } catch {
        return false;
    }
}

/**
 * Descobre a URL real da loja para uma oferta. A CheapShark responde ao /redirect com um 302;
 * lemos o cabeçalho Location (sem seguir o redirecionamento) e levamos o usuário direto à loja.
 * Se não for possível resolver, cai para o link de redirecionamento da CheapShark.
 */
exports.redirectToStore = async (req, res) => {
    const dealID = parseDealId(req.query.dealID);
    const fallback = `${CHEAPSHARK_REDIRECT}?dealID=${encodeURIComponent(dealID)}`;

    let target = null;
    try {
        target = await cache.remember(`store-link:${dealID}`, config.cacheTtl.storeLinks, async () => {
            const response = await api.get(CHEAPSHARK_REDIRECT, {
                params: { dealID },
                maxRedirects: 0,
                validateStatus: (status) => status >= 200 && status < 400,
            });
            const location = response.headers?.location;
            if (!location || !isStoreUrl(location)) {
                // Não guardamos falhas em cache: a próxima tentativa resolve de novo.
                throw new Error('Link da loja indisponível');
            }
            return location;
        });
    } catch {
        target = null;
    }

    // Cabeçalho de privacidade: não vaza a origem do app para a loja.
    res.set('Referrer-Policy', 'no-referrer');
    res.redirect(302, target || fallback);
};