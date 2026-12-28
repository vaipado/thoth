const HttpError = require('./httpError');

const SORT_OPTIONS = ['Deal Rating', 'Title', 'Savings', 'Price', 'Metacritic', 'Reviews', 'Release', 'Store', 'recent'];

const isIntString = (v) => /^\d+$/.test(v);
const isCsvOfInts = (v) => /^\d+(,\d+)*$/.test(v);

function bad(field, hint) {
    return new HttpError(400, `Parâmetro inválido: "${field}"${hint ? ` (${hint})` : ''}.`);
}

function intInRange(field, value, min, max) {
    if (!isIntString(value)) throw bad(field, 'esperado número inteiro');
    const n = Number(value);
    if (n < min || n > max) throw bad(field, `entre ${min} e ${max}`);
    return n;
}

function flag(field, value) {
    if (value !== '0' && value !== '1') throw bad(field, 'use 0 ou 1');
    return Number(value);
}

function text(field, value, maxLength = 100) {
    const clean = String(value).trim();
    if (!clean) throw bad(field, 'não pode ser vazio');
    if (clean.length > maxLength) throw bad(field, `máximo de ${maxLength} caracteres`);
    return clean;
}

function csvInts(field, value) {
    if (!isCsvOfInts(value)) throw bad(field, 'lista de números separados por vírgula');
    return value;
}

function digits(field, value) {
    if (!isIntString(value)) throw bad(field, 'esperado número inteiro');
    return value;
}

function oneOf(field, value, options) {
    if (!options.includes(value)) throw bad(field, `use: ${options.join(', ')}`);
    return value;
}

function price(field, value) {
    if (!/^\d{1,4}(\.\d{1,2})?$/.test(value)) throw bad(field, 'valor numérico, ex.: 19.99');
    return value;
}

/** Lê um parâmetro de query como string simples (rejeita arrays/objetos como ?a[]=1). */
function asString(field, raw) {
    if (typeof raw !== 'string') throw bad(field, 'valor inválido');
    return raw;
}

/**
 * Valida a query contra uma lista de regras e devolve SOMENTE os parâmetros permitidos.
 * Parâmetros desconhecidos são ignorados, nunca repassados para a API externa.
 */
function sanitize(query, rules) {
    const out = {};
    for (const [field, rule] of Object.entries(rules)) {
        if (query[field] === undefined || query[field] === '') continue;
        out[field] = rule(asString(field, query[field]));
    }
    return out;
}

const dealsRules = {
    storeID: (v) => csvInts('storeID', v),
    pageNumber: (v) => intInRange('pageNumber', v, 0, 1000),
    pageSize: (v) => intInRange('pageSize', v, 1, 60),
    sortBy: (v) => oneOf('sortBy', v, SORT_OPTIONS),
    desc: (v) => flag('desc', v),
    lowerPrice: (v) => price('lowerPrice', v),
    upperPrice: (v) => price('upperPrice', v),
    metacritic: (v) => intInRange('metacritic', v, 0, 99),
    steamRating: (v) => intInRange('steamRating', v, 0, 99),
    title: (v) => text('title', v),
    exact: (v) => flag('exact', v),
    AAA: (v) => flag('AAA', v),
    steamworks: (v) => flag('steamworks', v),
    onSale: (v) => flag('onSale', v),
};

const gamesSearchRules = {
    title: (v) => text('title', v),
    limit: (v) => intInRange('limit', v, 1, 60),
    exact: (v) => flag('exact', v),
    steamAppID: (v) => digits('steamAppID', v),
};

function parseGameId(id) {
    if (!isIntString(id)) throw new HttpError(400, 'ID de jogo inválido.');
    return id;
}

function parseGameIds(raw) {
    const value = asString('ids', raw);
    if (!isCsvOfInts(value)) throw bad('ids', 'lista de IDs separados por vírgula');
    const ids = [...new Set(value.split(','))];
    if (ids.length > 25) throw bad('ids', 'máximo de 25 IDs por requisição');
    return ids.sort((a, b) => Number(a) - Number(b)).join(',');
}

/** dealIDs da CheapShark são base64 "url-safe" (letras, números, + / = % - _). */
function parseDealId(raw) {
    const value = asString('dealID', raw ?? '');
    if (!/^[A-Za-z0-9%+/=_-]{10,120}$/.test(value)) throw bad('dealID');
    return value;
}

module.exports = { parseDealId, sanitize, dealsRules, gamesSearchRules, parseGameId, parseGameIds };
