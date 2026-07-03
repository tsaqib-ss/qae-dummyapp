import type { FastifyInstance } from 'fastify';
import { seedDatabase, resetDatabase } from '../seed-data.js';

/**
 * Test-only endpoints. Registered by server.ts ONLY when TEST_MODE=1.
 * These implement the diagram's "Data Seeding -> Test Data" path via the BE API,
 * driven by the Playwright global-setup (Playbook).
 */
export async function testRoutes(app: FastifyInstance) {
  app.post('/reset', async (_request, reply) => {
    await resetDatabase(app.prisma);
    return reply.send({ ok: true });
  });

  app.post('/seed', async (_request, reply) => {
    await seedDatabase(app.prisma);
    const [products, categories] = await Promise.all([
      app.prisma.product.count(),
      app.prisma.category.count(),
    ]);
    return reply.send({ ok: true, products, categories });
  });
}
