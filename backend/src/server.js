const app = require('./app');
const config = require('./config');

const server = app.listen(config.port, () => {
    console.log(`Servidor backend rodando em http://localhost:${config.port}`);
});

function shutdown(signal) {
    console.log(`${signal} recebido, encerrando...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
