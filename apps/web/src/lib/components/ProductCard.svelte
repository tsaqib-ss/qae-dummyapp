<script lang="ts">
  import { cart } from '$lib/stores/cart';
  import { formatPrice, type Product } from '@qae/shared';

  let { product }: { product: Product } = $props();

  let added = $state(false);
  let timer: ReturnType<typeof setTimeout>;

  function addToCart() {
    cart.add(product, 1);
    added = true;
    clearTimeout(timer);
    timer = setTimeout(() => (added = false), 1500);
  }
</script>

<div
  class="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md"
  data-testid="product-card"
  data-slug={product.slug}
>
  <a href="/product/{product.slug}" class="block focus-visible:outline-none" aria-label="View {product.name}">
    <div class="aspect-square overflow-hidden bg-gray-100">
      <img
        src={product.imageUrl}
        alt={product.name}
        loading="lazy"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </div>
    <div class="p-4 pb-2">
      <p class="text-xs uppercase tracking-wide text-gray-400">{product.category.name}</p>
      <h3 class="mt-1 truncate text-sm font-medium text-ink" data-testid="product-name">{product.name}</h3>
      <p class="mt-2 text-sm font-semibold" data-testid="product-price">{formatPrice(product.priceCents)}</p>
    </div>
  </a>

  <div class="mt-auto p-4 pt-2">
    <button
      type="button"
      onclick={addToCart}
      disabled={product.stock === 0}
      data-testid="card-add-to-cart"
      aria-label={product.stock === 0 ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
      class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-ink"
    >
      {product.stock === 0 ? 'Out of stock' : added ? 'Added ✓' : 'Add to cart'}
    </button>
    <span class="sr-only" role="status" aria-live="polite">
      {added ? `${product.name} added to cart` : ''}
    </span>
  </div>
</div>
