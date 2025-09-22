import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import express from 'express';
import http from 'http';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';

import { typeDefs } from './schema/typeDefs.js';
import { resolvers } from './schema/resolvers.js';
import { createAuthContext } from './auth/auth.js';

dotenv.config();

const PORT = process.env.PORT || 4000;

export const startServer = async () => {
  const app = express();
  const httpServer = http.createServer(app);

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins: [
      ApolloServerPluginDrainHttpServer({ httpServer })
    ],
    introspection: process.env.NODE_ENV !== 'production',
    csrfPrevention: false,
    formatError: (error) => {
      console.error('GraphQL Error:', error);
      return {
        message: error.message,
        code: error.extensions?.code || 'INTERNAL_SERVER_ERROR'
      };
    }
  });

  await server.start();

  app.use(
    '/graphql',
    cors({
      origin: process.env.NODE_ENV === 'production' 
        ? ['https://your-domain.com'] 
        : ['http://localhost:3000', 'http://localhost:4000'],
      credentials: true
    }),
    bodyParser.json({ limit: '10mb' }),
    expressMiddleware(server, {
      context: async ({ req }) => {
        try {
          const authContext = createAuthContext(req);
          return authContext;
        } catch (error) {
          throw error;
        }
      }
    })
  );

  app.get('/health', (req, res) => {
    res.json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      service: 'graphql-api'
    });
  });

  app.get('/', (req, res) => {
    res.json({
      message: 'GraphQL API Server',
      version: '1.0.0',
      endpoints: {
        graphql: '/graphql',
        health: '/health'
      },
      authentication: 'Bearer token required for GraphQL endpoint'
    });
  });

  app.use((error, req, res, next) => {
    console.error('Express Error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
  });

  await new Promise((resolve) => {
    httpServer.listen({ port: PORT }, resolve);
  });

  console.log('Server Started');
  console.log(`Server URL: http://localhost:${PORT}/`);
  console.log(`GraphQL Endpoint: http://localhost:${PORT}/graphql`);
  console.log(`Health Check: http://localhost:${PORT}/health`);
  console.log('Generate auth token: npm run generate-token');

  return { server, app, httpServer };
};

export default startServer;
