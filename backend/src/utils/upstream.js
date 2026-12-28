const HttpError = require('./httpError');

/** Converte qualquer erro para o padrão de objeto estipulado para tratamento */
function toHttpError(error) {
    if (error instanceof HttpError) return error;

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
        return new HttpError(504, 'A API de ofertas demorou demais para responder. Tente novamente.');

    if (error.response?.status === 429)
        return new HttpError(429, 'Muitas requisições à API de ofertas. Aguarde um instante e tente de novo.');

    if (error.response || error.request)
        return new HttpError(502, 'A API de ofertas está indisponível no momento.');

    return error;
}

module.exports = { toHttpError };
