import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { prisma } from './prisma.js';
import { authRoutes } from './routes/auth.js';
import { productRoutes } from './routes/products.js';
import { categoryRoutes } from './routes/categories.js';
import { orderRoutes } from './routes/orders.js';
import { adminRoutes } from './routes/admin.js';
import { testRoutes } from './routes/test.js';

const PORT = Number(process.env.API_PORT ?? 3001);
const WEB_ORIGIN = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret';
const TEST_MODE = process.env.TEST_MODE === '1';

export async function buildServer() {
  const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? 'info' } });

  await app.register(cors, { origin: WEB_ORIGIN, credentials: true });
  await app.register(jwt, { secret: JWT_SECRET });

  app.decorate('prisma', prisma);

  // Auth guard: usage -> { preHandler: [app.authenticate] }
  app.decorate('authenticate', async function (request: any, reply: any) {
    try {
      await request.jwtVerify();
    } catch {
      reply.code(401).send({ error: 'Unauthorized', message: 'Invalid or missing token' });
    }
  });

  // Admin guard: valid token AND role === ADMIN
  app.decorate('authenticateAdmin', async function (request: any, reply: any) {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({ error: 'Unauthorized', message: 'Invalid or missing token' });
    }
    if (request.user.role !== 'ADMIN') {
      return reply.code(403).send({ error: 'Forbidden', message: 'Admin access required' });
    }
  });

  app.get('/health', async () => ({ status: 'ok', testMode: TEST_MODE }));

  await app.register(authRoutes, { prefix: '/auth' });
  await app.register(productRoutes, { prefix: '/products' });
  await app.register(categoryRoutes, { prefix: '/categories' });
  await app.register(orderRoutes, { prefix: '/orders' });
  await app.register(adminRoutes, { prefix: '/admin' });

  // Test-only endpoints (seeding via BE API). Registered only when TEST_MODE=1.
  if (TEST_MODE) {
    await app.register(testRoutes, { prefix: '/test' });
    app.log.info('TEST_MODE enabled: /test/reset and /test/seed exposed');
  }

  return app;
}

async function start() {
  const app = await buildServer();
  try {
    await app.listen({ port: PORT, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
