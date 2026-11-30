import { startServer } from './app/index.js';
import env from './config/env.js';
import { prisma } from './lib/db.js';
import { redis } from './lib/redis.js';

async function init() {
    const { app, apolloServer } = await startServer();
    const port = env.port ?? 9000;
    const httpServer = app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });

    let shutdownPromise: Promise<void> | undefined;

    const shutdown = (signal: 'SIGINT' | 'SIGTERM') => {
        if (shutdownPromise) return shutdownPromise;

        shutdownPromise = (async () => {
            console.log(`${signal} received; shutting down gracefully`);

            try {
                await new Promise<void>((resolve, reject) => {
                    httpServer.close((error) => {
                        if (error) reject(error);
                        else resolve();
                    });
                });
            } catch (error) {
                console.error('Failed to close HTTP server:', error);
                process.exitCode = 1;
            }

            console.log('HTTP server closed');

            const closeRedis = async () => {
                if (redis.status === 'ready') {
                    await redis.quit();
                } else {
                    redis.disconnect();
                }
            };

            const results = await Promise.allSettled([
                apolloServer.stop().then(() => console.log('Apollo Server stopped')),
                prisma.$disconnect().then(() => console.log('Prisma disconnected')),
                closeRedis().then(() => console.log('Redis disconnected')),
            ]);

            for (const result of results) {
                if (result.status === 'rejected') {
                    console.error('Failed to close server resource:', result.reason);
                    process.exitCode = 1;
                }
            }

            console.log('Server shutdown complete');
        })();

        return shutdownPromise;
    };

    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void init().catch((error: unknown) => {
    console.error('Failed to start server:', error);
    process.exitCode = 1;
});