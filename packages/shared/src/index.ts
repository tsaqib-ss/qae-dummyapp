import { z } from 'zod';

/* ---------- Auth ---------- */

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  user: User;
}

/* ---------- Catalog ---------- */

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  imageUrl: string;
  stock: number;
  category: Category;
}

export const productInputSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug: lowercase letters, numbers, dashes only'),
  description: z.string().min(1, 'Description is required'),
  priceCents: z.number().int().nonnegative('Price must be >= 0'),
  imageUrl: z.string().url('Must be a valid URL'),
  stock: z.number().int().nonnegative('Stock must be >= 0'),
  categoryId: z.string().min(1, 'Category is required'),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const productSortValues = ['newest', 'price_asc', 'price_desc'] as const;
export type ProductSort = (typeof productSortValues)[number];

export const productQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(), // category slug
  sort: z.enum(productSortValues).default('newest'),
});
export type ProductQuery = z.infer<typeof productQuerySchema>;

/* ---------- Cart / Orders ---------- */

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  qty: number;
}

export const orderItemInputSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int().positive(),
});

export const createOrderSchema = z.object({
  shippingName: z.string().min(1, 'Name is required'),
  shippingAddress: z.string().min(1, 'Address is required'),
  items: z.array(orderItemInputSchema).min(1, 'Cart is empty'),
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  qty: number;
  priceCents: number;
}

export interface Order {
  id: string;
  totalCents: number;
  status: string;
  shippingName: string;
  shippingAddress: string;
  createdAt: string;
  items: OrderItem[];
}

/* ---------- Helpers ---------- */

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
}

export interface ApiError {
  error: string;
  message: string;
}
