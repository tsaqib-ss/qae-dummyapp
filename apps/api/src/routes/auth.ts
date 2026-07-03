import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { registerSchema, loginSchema, type AuthResponse } from '@qae/shared';

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'ValidationError', message: parsed.error.issues[0].message });
    }
    const { name, email, password } = parsed.data;

    const existing = await app.prisma.user.findUnique({ where: { email } });
    if (existing) {
      return reply.code(409).send({ error: 'Conflict', message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await app.prisma.user.create({ data: { name, email, passwordHash } });

    const token = app.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    const body: AuthResponse = {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role as any },
    };
    return reply.code(201).send(body);
  });

  app.post('/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'ValidationError', message: parsed.error.issues[0].message });
    }
    const { email, password } = parsed.data;

    const user = await app.prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return reply.code(401).send({ error: 'Unauthorized', message: 'Invalid email or password' });
    }

    const token = app.jwt.sign({ sub: user.id, email: user.email, role: user.role });
    const body: AuthResponse = {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role as any },
    };
    return reply.send(body);
  });

  app.get('/me', { preHandler: [app.authenticate] }, async (request, reply) => {
    const user = await app.prisma.user.findUnique({ where: { id: request.user.sub } });
    if (!user) return reply.code(404).send({ error: 'NotFound', message: 'User not found' });
    return reply.send({ id: user.id, name: user.name, email: user.email, role: user.role });
  });
}
