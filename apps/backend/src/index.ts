import { app } from './app';
import { logger } from './utils/logger';
import { prisma } from './config/database';
import { redis } from './config/redis';
import { startQueues } from './jobs/queues';
import { connectFabricGateway, disconnectFabric } from './blockchain/gateway';
import { setupFabricEventListeners } from './blockchain/event-listener';

import { createServer } from 'http';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { typeDefs } from './graphql/schema';
import { resolvers } from './graphql/resolvers';
import { initSocket } from './socket/socket.server';
import { startPricingJob } from './jobs/pricing-update.job';
import express from 'express';
const PORT = process.env.PORT || 4000;

async function bootstrap() {
  try {
    // 1. Database Connect (Prisma connects implicitly on first query, but we can test here)
    await prisma.$connect();
    logger.info('🟢 Connected to PostgreSQL database.');

    // 2. Redis connects automatically (handled in config)
    
    // 3. Mount Bull Queues and Jobs
    startQueues();
    startPricingJob();

    // 4. Connect to Fabric SDK
    const network = await connectFabricGateway();
    if (network) {
        // 5. Setup Blockchain Event Subscriptions
        await setupFabricEventListeners();
    }

    // 6. Setup Apollo GraphQL
    const apolloServer = new ApolloServer({ typeDefs, resolvers });
    await apolloServer.start();
    app.use('/graphql', express.json(), expressMiddleware(apolloServer));

    // 7. Start HTTP and WebSocket Server
    const httpServer = createServer(app);
    initSocket(httpServer);

    const server = httpServer.listen(PORT, () => {
      logger.info(`🚀 VeriFarm Backend API running natively on http://localhost:${PORT}`);
      logger.info(`📊 GraphQL Playground available at http://localhost:${PORT}/graphql`);
    });

    // Graceful Shutdown routines
    const gracefulShutdown = async (signal: string) => {
      logger.info(`Received ${signal}, commencing gracious shutdown...`);
      server.close();
      await prisma.$disconnect();
      redis.disconnect();
      disconnectFabric();
      process.exit(0);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (err) {
    logger.error('Failed to bootstrap the backend server:', err);
    process.exit(1);
  }
}

bootstrap();
