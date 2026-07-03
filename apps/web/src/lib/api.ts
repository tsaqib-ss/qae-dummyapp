import { env } from '$env/dynamic/public';
import { get } from 'svelte/store';
import { auth } from './stores/auth';
import type {
  AuthResponse,
  Category,
  CreateOrderInput,
  LoginInput,
  Order,
  Product,
  ProductInput,
  ProductQuery,
  RegisterInput,
  User,
} from '@qae/shared';

const BASE = env.PUBLIC_API_URL ?? 'http://localhost:3001';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = get(auth).token;
  const headers: Record<string, string> = { ...(init.headers as any) };
  // Only send a JSON content-type when there's actually a body — Fastify's JSON
  // parser rejects an empty body when content-type is application/json (e.g. DELETE).
  if (init.body != null) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const message = data?.message ?? `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  // auth
  register: (body: RegisterInput) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: LoginInput) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request<User>('/auth/me'),

  // catalog
  products: (q: Partial<ProductQuery> = {}) => {
    const params = new URLSearchParams();
    if (q.search) params.set('search', q.search);
    if (q.category) params.set('category', q.category);
    if (q.sort) params.set('sort', q.sort);
    const qs = params.toString();
    return request<Product[]>(`/products${qs ? `?${qs}` : ''}`);
  },
  product: (slug: string) => request<Product>(`/products/${slug}`),
  categories: () => request<Category[]>('/categories'),

  // orders
  createOrder: (body: CreateOrderInput) =>
    request<Order>('/orders', { method: 'POST', body: JSON.stringify(body) }),
  orders: () => request<Order[]>('/orders'),
  order: (id: string) => request<Order>(`/orders/${id}`),

  // admin CMS (product CRUD)
  admin: {
    products: () => request<Product[]>('/admin/products'),
    product: (id: string) => request<Product>(`/admin/products/${id}`),
    create: (body: ProductInput) =>
      request<Product>('/admin/products', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: ProductInput) =>
      request<Product>(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id: string) => request<null>(`/admin/products/${id}`, { method: 'DELETE' }),
  },
};
