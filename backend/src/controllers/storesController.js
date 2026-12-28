const api = require('../services/api');
const config = require('../config');
const { cache } = require('../utils/cache');

exports.getStores = async (req, res) => {
    const data = await cache.remember('stores', config.cacheTtl.stores, async () => {
        const response = await api.get('/stores');
        return response.data;
    });
    res.status(200).json(data);
};
