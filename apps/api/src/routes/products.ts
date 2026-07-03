import type { FastifyInstance } from 'fastify';
import type { Prisma } from '@prisma/client';
import { productQuerySchema, type Product } from '@qae/shared';

function toDto(p: any): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    priceCents: p.priceCents,
    imageUrl: p.imageUrl,
    stock: p.stock,
    category: { id: p.category.id, name: p.category.name, slug: p.category.slug },
  };
}

export async function productRoutes(app: FastifyInstance) {
  app.get('/', async (request, reply) => {
    const parsed = productQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'ValidationError', message: parsed.error.issues[0].message });
    }
    const { search, category, sort } = parsed.data;

    const where: Prisma.ProductWhereInput = {};
    if (search) where.name = { contains: search };
    if (category) where.category = { slug: category };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === 'price_asc' ? { priceCents: 'asc' }
      : sort === 'price_desc' ? { priceCents: 'desc' }
      : { createdAt: 'desc' };

    const products = await app.prisma.product.findMany({ where, orderBy, include: { category: true } });
    return reply.send(products.map(toDto));
  });

  app.get('/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const product = await app.prisma.product.findUnique({ where: { slug }, include: { category: true } });
    if (!product) return reply.code(404).send({ error: 'NotFound', message: 'Product not found' });
    return reply.send(toDto(product));
  });
}
