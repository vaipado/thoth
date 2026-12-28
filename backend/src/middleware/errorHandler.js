const HttpError = require('../utils/httpError');
const { toHttpError } = require('../utils/upstream');

function notFound(req, res, next) {
    next(new HttpError(404, 'Rota não encontrada.'));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    const error = toHttpError(err);
    const status = error.status || 500;

    if (status >= 500) console.error(`[${req.method} ${req.originalUrl}]`, err.message);

    res.status(status).json({
        error: error.expose ? error.message : 'Erro interno do servidor.',
    });
}

module.exports = { notFound, errorHandler };
