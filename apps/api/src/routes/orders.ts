import type { FastifyInstance } from 'fastify';
import { createOrderSchema, type Order } from '@qae/shared';

function toDto(o: any): Order {
  return {
    id: o.id,
    totalCents: o.totalCents,
    status: o.status,
    shippingName: o.shippingName,
    shippingAddress: o.shippingAddress,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((it: any) => ({
      id: it.id,
      productId: it.productId,
      name: it.product?.name ?? '',
      qty: it.qty,
      priceCents: it.priceCents,
    })),
  };
}

export async function orderRoutes(app: FastifyInstance) {
  // Create order (checkout)
  app.post('/', { preHandler: [app.authenticate] }, async (request, reply) => {
    const parsed = createOrderSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'ValidationError', message: parsed.error.issues[0].message });
    }
    const { shippingName, shippingAddress, items } = parsed.data;
    const userId = request.user.sub;

    const ids = items.map((i) => i.productId);
    const products = await app.prisma.product.findMany({ where: { id: { in: ids } } });
    const byId = new Map(products.map((p) => [p.id, p]));

    // Validate existence + stock
    for (const item of items) {
      const p = byId.get(item.productId);
      if (!p) return reply.code(400).send({ error: 'BadRequest', message: `Product ${item.productId} not found` });
      if (p.stock < item.qty) {
        return reply.code(409).send({ error: 'OutOfStock', message: `Not enough stock for ${p.name}` });
      }
    }

    const totalCents = items.reduce((sum, i) => sum + byId.get(i.productId)!.priceCents * i.qty, 0);

    const order = await app.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId,
          totalCents,
          shippingName,
          shippingAddress,
          items: {
            create: items.map((i) => ({
              productId: i.productId,
              qty: i.qty,
              priceCents: byId.get(i.productId)!.priceCents,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      });
      for (const i of items) {
        await tx.product.update({ where: { id: i.productId }, data: { stock: { decrement: i.qty } } });
      }
      return created;
    });

    return reply.code(201).send(toDto(order));
  });

  // Order history for the authenticated user
  app.get('/', { preHandler: [app.authenticate] }, async (request, reply) => {
    const orders = await app.prisma.order.findMany({
      where: { userId: request.user.sub },
      orderBy: { createdAt: 'desc' },
      include: { items: { include: { product: true } } },
    });
    return reply.send(orders.map(toDto));
  });

  // Single order (ownership enforced)
  app.get('/:id', { preHandler: [app.authenticate] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const order = await app.prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } } },
    });
    if (!order || order.userId !== request.user.sub) {
      return reply.code(404).send({ error: 'NotFound', message: 'Order not found' });
    }
    return reply.send(toDto(order));
  });
}
