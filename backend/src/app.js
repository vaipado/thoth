const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const config = require('./config');
const dealsRoutes = require('./routes/dealsRoutes');
const gamesRoutes = require('./routes/gamesRoutes');
const storesRoutes = require('./routes/storesRoutes');
const healthRoutes = require('./routes/healthRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

if (config.trustProxy) {
    app.set('trust proxy', config.trustProxy);
}

app.use(helmet());
app.use(
    cors({
        origin: config.corsOrigins.length
            ? config.corsOrigins
            : config.isProduction
              ? false
              : true,
        exposedHeaders: ['X-Total-Pages'],
    })
);
app.use(express.json({ limit: '10kb' }));

// Fora do rate limit: health checks da hospedagem não consomem cota nem recebem 429.
app.use('/api/health', healthRoutes);

app.use(
    '/api',
    rateLimit({
        windowMs: config.rateLimit.windowMs,
        limit: config.rateLimit.max,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: { error: 'Muitas requisições. Tente novamente em instantes.' },
    })
);

app.use('/api/deals', dealsRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/stores', storesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;