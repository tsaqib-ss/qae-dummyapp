<script lang="ts">
  import { page } from '$app/state';
  import { api } from '$lib/api';
  import { cart } from '$lib/stores/cart';
  import Button from '$lib/components/Button.svelte';
  import { formatPrice, type Product } from '@qae/shared';

  let product = $state<Product | null>(null);
  let loading = $state(true);
  let error = $state('');
  let qty = $state(1);
  let added = $state(false);

  $effect(() => {
    const slug = page.params.slug;
    loading = true;
    error = '';
    api
      .product(slug)
      .then((p) => (product = p))
      .catch((e) => (error = (e as Error).message))
      .finally(() => (loading = false));
  });

  function addToCart() {
    if (!product) return;
    cart.add(product, qty);
    added = true;
    setTimeout(() => (added = false), 1500);
  }
</script>

<svelte:head><title>{product ? product.name : 'Product'} — minishop</title></svelte:head>

<a href="/" class="mb-6 inline-block text-sm text-gray-500 hover:text-ink">← Back to shop</a>

{#if loading}
  <p class="text-sm text-gray-400" data-testid="loading">Loading…</p>
{:else if error}
  <p class="rounded-lg bg-red-50 p-4 text-sm text-red-600" data-testid="error">{error}</p>
{:else if product}
  <div class="grid gap-8 md:grid-cols-2">
    <div class="overflow-hidden rounded-2xl bg-gray-100">
      <img src={product.imageUrl} alt={product.name} class="aspect-square w-full object-cover" />
    </div>
    <div>
      <p class="text-xs uppercase tracking-wide text-gray-400">{product.category.name}</p>
      <h1 class="mt-1 text-3xl font-semibold tracking-tight" data-testid="detail-name">{product.name}</h1>
      <p class="mt-3 text-2xl font-semibold" data-testid="detail-price">{formatPrice(product.priceCents)}</p>
      <p class="mt-5 text-sm leading-relaxed text-gray-600">{product.description}</p>

      <p class="mt-4 text-sm {product.stock > 0 ? 'text-green-600' : 'text-red-500'}" data-testid="stock">
        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
      </p>

      <div class="mt-6 flex items-center gap-4">
        <div class="flex items-center rounded-lg border border-gray-300">
          <button class="px-3 py-2 text-lg" onclick={() => (qty = Math.max(1, qty - 1))} data-testid="qty-dec" aria-label="Decrease">−</button>
          <span class="w-10 text-center text-sm" data-testid="qty-value">{qty}</span>
          <button class="px-3 py-2 text-lg" onclick={() => (qty = qty + 1)} data-testid="qty-inc" aria-label="Increase">+</button>
        </div>
        <Button testid="add-to-cart" disabled={product.stock === 0} onclick={addToCart}>
          {added ? 'Added ✓' : 'Add to cart'}
        </Button>
      </div>
    </div>
  </div>
{/if}
