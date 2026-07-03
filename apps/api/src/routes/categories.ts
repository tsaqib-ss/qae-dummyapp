import type { FastifyInstance } from 'fastify';

export async function categoryRoutes(app: FastifyInstance) {
  app.get('/', async (_request, reply) => {
    const categories = await app.prisma.category.findMany({ orderBy: { name: 'asc' } });
    return reply.send(categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })));
  });
}
