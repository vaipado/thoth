/**
 * Cache em memória com TTL, limite de tamanho e deduplicação de requisições
 * simultâneas (várias chamadas iguais em paralelo geram só uma ida à API externa).
 */
class TTLCache {
    constructor({ maxEntries = 500 } = {}) {
        this.maxEntries = maxEntries;
        this.store = new Map();
        this.inFlight = new Map();
    }

    get(key) {
        const entry = this.store.get(key);
        if (!entry) return undefined;
        if (entry.expiresAt <= Date.now()) {
            this.store.delete(key);
            return undefined;
        }
        return entry.value;
    }

    set(key, value, ttlMs) {
        if (!this.store.has(key) && this.store.size >= this.maxEntries) {
            // Map preserva ordem de inserção: remove a entrada mais antiga.
            this.store.delete(this.store.keys().next().value);
        }
        this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
    }

    async remember(key, ttlMs, loader) {
        const cached = this.get(key);
        if (cached !== undefined) return cached;

        if (this.inFlight.has(key)) return this.inFlight.get(key);

        const promise = (async () => {
            try {
                const value = await loader();
                this.set(key, value, ttlMs);
                return value;
            } finally {
                this.inFlight.delete(key);
            }
        })();

        this.inFlight.set(key, promise);
        return promise;
    }

    clear() {
        this.store.clear();
        this.inFlight.clear();
    }
}

module.exports = { TTLCache, cache: new TTLCache() };