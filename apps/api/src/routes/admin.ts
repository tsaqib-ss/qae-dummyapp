import type { FastifyInstance } from 'fastify';
import { productInputSchema, type Product } from '@qae/shared';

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

/** Admin-only product CMS. All routes guarded by role === ADMIN. */
export async function adminRoutes(app: FastifyInstance) {
  app.addHook('preHandler', app.authenticateAdmin);

  // List (admin view)
  app.get('/products', async (_request, reply) => {
    const products = await app.prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { category: true },
    });
    return reply.send(products.map(toDto));
  });

  // Single by id (for edit form)
  app.get('/products/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const product = await app.prisma.product.findUnique({ where: { id }, include: { category: true } });
    if (!product) return reply.code(404).send({ error: 'NotFound', message: 'Product not found' });
    return reply.send(toDto(product));
  });

  // Create
  app.post('/products', async (request, reply) => {
    const parsed = productInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'ValidationError', message: parsed.error.issues[0].message });
    }
    const data = parsed.data;

    const cat = await app.prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) return reply.code(400).send({ error: 'BadRequest', message: 'Category not found' });

    const dupe = await app.prisma.product.findUnique({ where: { slug: data.slug } });
    if (dupe) return reply.code(409).send({ error: 'Conflict', message: 'Slug already in use' });

    const created = await app.prisma.product.create({ data, include: { category: true } });
    return reply.code(201).send(toDto(created));
  });

  // Update
  app.put('/products/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = productInputSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'ValidationError', message: parsed.error.issues[0].message });
    }
    const data = parsed.data;

    const existing = await app.prisma.product.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'NotFound', message: 'Product not found' });

    const cat = await app.prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) return reply.code(400).send({ error: 'BadRequest', message: 'Category not found' });

    const slugOwner = await app.prisma.product.findUnique({ where: { slug: data.slug } });
    if (slugOwner && slugOwner.id !== id) {
      return reply.code(409).send({ error: 'Conflict', message: 'Slug already in use' });
    }

    const updated = await app.prisma.product.update({ where: { id }, data, include: { category: true } });
    return reply.send(toDto(updated));
  });

  // Delete
  app.delete('/products/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await app.prisma.product.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'NotFound', message: 'Product not found' });
    try {
      await app.prisma.product.delete({ where: { id } });
    } catch {
      return reply.code(409).send({ error: 'Conflict', message: 'Cannot delete: product is referenced by existing orders' });
    }
    return reply.code(204).send();
  });
}
