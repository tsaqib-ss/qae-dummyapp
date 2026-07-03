<script lang="ts">
  import { goto } from '$app/navigation';
  import { api } from '$lib/api';
  import ProductForm from '$lib/components/ProductForm.svelte';
  import type { Category, ProductInput } from '@qae/shared';

  let categories = $state<Category[]>([]);
  $effect(() => {
    void api.categories().then((c) => (categories = c));
  });

  async function create(values: ProductInput) {
    await api.admin.create(values);
    goto('/admin');
  }
</script>

<svelte:head><title>New product — admin</title></svelte:head>

<a href="/admin" class="mb-4 inline-block text-sm text-gray-500 hover:text-ink">← Back to products</a>
<h1 class="mb-6 text-lg font-semibold">New product</h1>

<ProductForm {categories} submitLabel="Create product" onSubmit={create} />
