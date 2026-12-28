const api = require('../services/api');
const config = require('../config');
const HttpError = require('../utils/httpError');
const { cache } = require('../utils/cache');
const { sanitize, gamesSearchRules, parseGameId, parseGameIds } = require('../utils/validate');

exports.searchGames = async (req, res) => {
    // ?ids=1,2,3 devolve vários jogos de uma vez (usado na página de favoritos).
    if (req.query.ids !== undefined) {
        const ids = parseGameIds(req.query.ids);
        const data = await cache.remember(`games:ids:${ids}`, config.cacheTtl.games, async () => {
            const response = await api.get('/games', { params: { ids } });
            return response.data;
        });
        return res.status(200).json(data);
    }

    const params = sanitize(req.query, gamesSearchRules);
    if (!params.title && !params.steamAppID) {
        throw new HttpError(400, 'Informe "title", "steamAppID" ou "ids" para buscar jogos.');
    }

    const data = await cache.remember(`games:search:${JSON.stringify(params)}`, config.cacheTtl.games, async () => {
        const response = await api.get('/games', { params });
        return response.data;
    });
    res.status(200).json(data);
};

exports.getGameById = async (req, res) => {
    const id = parseGameId(req.params.id);

    const data = await cache.remember(`games:id:${id}`, config.cacheTtl.games, async () => {
        const response = await api.get('/games', { params: { id } });
        return response.data;
    });

    // A CheapShark responde [] (e não 404) quando o jogo não existe.
    if (!data || Array.isArray(data) || !data.info) {
        throw new HttpError(404, 'Jogo não encontrado.');
    }
    res.status(200).json(data);
};
