<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '$lib/api';
  import ProductForm from '$lib/components/ProductForm.svelte';
  import type { Category, Product, ProductInput } from '@qae/shared';

  let categories = $state<Category[]>([]);
  let product = $state<Product | null>(null);
  let loading = $state(true);
  let error = $state('');

  $effect(() => {
    const id = page.params.id;
    Promise.all([api.categories(), api.admin.product(id)])
      .then(([c, p]) => {
        categories = c;
        product = p;
      })
      .catch((e) => (error = (e as Error).message))
      .finally(() => (loading = false));
  });

  async function save(values: ProductInput) {
    await api.admin.update(page.params.id, values);
    goto('/admin');
  }
</script>

<svelte:head><title>Edit product — admin</title></svelte:head>

<a href="/admin" class="mb-4 inline-block text-sm text-gray-500 hover:text-ink">← Back to products</a>

{#if loading}
  <p class="text-sm text-gray-400" data-testid="loading">Loading…</p>
{:else if error}
  <p class="rounded-lg bg-red-50 p-4 text-sm text-red-600" data-testid="error">{error}</p>
{:else if product}
  <h1 class="mb-6 text-lg font-semibold">Edit “{product.name}”</h1>
  <ProductForm {categories} initial={product} submitLabel="Save changes" onSubmit={save} />
{/if}
