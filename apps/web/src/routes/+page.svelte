<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { api } from '$lib/api';
  import ProductCard from '$lib/components/ProductCard.svelte';
  import { productSortValues, type Category, type Product, type ProductSort } from '@qae/shared';

  let products = $state<Product[]>([]);
  let categories = $state<Category[]>([]);
  let loading = $state(true);
  let error = $state('');

  const sortLabels: Record<ProductSort, string> = {
    newest: 'Newest',
    price_asc: 'Price: Low to High',
    price_desc: 'Price: High to Low',
  };

  // Reactively derive query from the URL and refetch.
  $effect(() => {
    const search = page.url.searchParams.get('search') ?? undefined;
    const category = page.url.searchParams.get('category') ?? undefined;
    const sort = (page.url.searchParams.get('sort') as ProductSort) ?? 'newest';
    void loadProducts({ search, category, sort });
  });

  $effect(() => {
    void api.categories().then((c) => (categories = c)).catch(() => {});
  });

  async function loadProducts(q: { search?: string; category?: string; sort?: ProductSort }) {
    loading = true;
    error = '';
    try {
      products = await api.products(q);
    } catch (e) {
      error = (e as Error).message;
    } finally {
      loading = false;
    }
  }

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(page.url.searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    goto(`/?${params.toString()}`, { keepFocus: true, noScroll: true });
  }

  const activeCategory = $derived(page.url.searchParams.get('category') ?? '');
  const activeSort = $derived((page.url.searchParams.get('sort') as ProductSort) ?? 'newest');
</script>

<svelte:head><title>minishop — catalog</title></svelte:head>

<div class="mb-8">
  <h1 class="text-2xl font-semibold tracking-tight">Shop</h1>
  <p class="mt-1 text-sm text-gray-500">Minimal goods, thoughtfully picked.</p>
</div>

<div class="mb-6 flex flex-wrap items-center gap-2">
  <button
    class="rounded-full border px-3.5 py-1.5 text-sm {activeCategory === '' ? 'border-ink bg-ink text-white' : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400'}"
    onclick={() => setParam('category', '')}
    data-testid="category-all"
  >All</button>
  {#each categories as c (c.id)}
    <button
      class="rounded-full border px-3.5 py-1.5 text-sm {activeCategory === c.slug ? 'border-ink bg-ink text-white' : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400'}"
      onclick={() => setParam('category', c.slug)}
      data-testid="category-{c.slug}"
    >{c.name}</button>
  {/each}

  <select
    class="ml-auto rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm"
    value={activeSort}
    onchange={(e) => setParam('sort', (e.target as HTMLSelectElement).value)}
    data-testid="sort-select"
  >
    {#each productSortValues as s}
      <option value={s}>{sortLabels[s]}</option>
    {/each}
  </select>
</div>

{#if error}
  <p class="rounded-lg bg-red-50 p-4 text-sm text-red-600" data-testid="error">{error}</p>
{:else if loading}
  <p class="text-sm text-gray-400" data-testid="loading">Loading…</p>
{:else if products.length === 0}
  <p class="text-sm text-gray-500" data-testid="empty">No products found.</p>
{:else}
  <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" data-testid="product-grid">
    {#each products as product (product.id)}
      <ProductCard {product} />
    {/each}
  </div>
{/if}
