import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';
import type { CartItem, Product } from '@qae/shared';

const KEY = 'qae_cart';

function load(): CartItem[] {
  if (!browser) return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function createCart() {
  const store = writable<CartItem[]>(load());
  const { subscribe, update, set } = store;

  function persist(items: CartItem[]) {
    if (browser) localStorage.setItem(KEY, JSON.stringify(items));
    set(items);
  }

  return {
    subscribe,
    add(product: Product, qty = 1) {
      update((items) => {
        const existing = items.find((i) => i.productId === product.id);
        let next: CartItem[];
        if (existing) {
          next = items.map((i) => (i.productId === product.id ? { ...i, qty: i.qty + qty } : i));
        } else {
          next = [
            ...items,
            {
              productId: product.id,
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              imageUrl: product.imageUrl,
              qty,
            },
          ];
        }
        if (browser) localStorage.setItem(KEY, JSON.stringify(next));
        return next;
      });
    },
    setQty(productId: string, qty: number) {
      update((items) => {
        const next = items
          .map((i) => (i.productId === productId ? { ...i, qty } : i))
          .filter((i) => i.qty > 0);
        if (browser) localStorage.setItem(KEY, JSON.stringify(next));
        return next;
      });
    },
    remove(productId: string) {
      update((items) => {
        const next = items.filter((i) => i.productId !== productId);
        if (browser) localStorage.setItem(KEY, JSON.stringify(next));
        return next;
      });
    },
    clear() {
      persist([]);
    },
  };
}

export const cart = createCart();

export const cartCount = derived(cart, ($cart) => $cart.reduce((n, i) => n + i.qty, 0));
export const cartTotal = derived(cart, ($cart) => $cart.reduce((n, i) => n + i.priceCents * i.qty, 0));
