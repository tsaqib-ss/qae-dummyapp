<script lang="ts">
  import { api } from '$lib/api';
  import Button from '$lib/components/Button.svelte';
  import { formatPrice, type Product } from '@qae/shared';

  let products = $state<Product[]>([]);
  let loading = $state(true);
  let error = $state('');

  async function load() {
    loading = true;
    error = '';
    try {
      products = await api.admin.products();
    } catch (e) {
      error = (e as Error).message;
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    void load();
  });

  async function remove(p: Product) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await api.admin.remove(p.id);
      products = products.filter((x) => x.id !== p.id);
    } catch (e) {
      alert((e as Error).message);
    }
  }
</script>

<svelte:head><title>Admin — products</title></svelte:head>

<div class="mb-5 flex items-center justify-between">
  <h1 class="text-lg font-semibold">Products <span class="text-gray-400" data-testid="product-total">({products.length})</span></h1>
  <Button href="/admin/new" testid="new-product">+ New product</Button>
</div>

{#if loading}
  <p class="text-sm text-gray-400" data-testid="loading">Loading…</p>
{:else if error}
  <p class="rounded-lg bg-red-50 p-4 text-sm text-red-600" data-testid="error">{error}</p>
{:else}
  <div class="overflow-x-auto rounded-xl border border-gray-200 bg-white">
    <table class="w-full text-sm" data-testid="admin-product-table">
      <thead class="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-400">
        <tr>
          <th class="px-4 py-3">Product</th>
          <th class="px-4 py-3">Category</th>
          <th class="px-4 py-3 text-right">Price</th>
          <th class="px-4 py-3 text-right">Stock</th>
          <th class="px-4 py-3"></th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-100">
        {#each products as p (p.id)}
          <tr data-testid="admin-row" data-slug={p.slug}>
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                <img src={p.imageUrl} alt="" class="h-10 w-10 rounded object-cover" />
                <span class="font-medium" data-testid="admin-row-name">{p.name}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-gray-500">{p.category.name}</td>
            <td class="px-4 py-3 text-right">{formatPrice(p.priceCents)}</td>
            <td class="px-4 py-3 text-right">{p.stock}</td>
            <td class="px-4 py-3">
              <div class="flex justify-end gap-2">
                <a href="/admin/{p.id}/edit" class="text-accent hover:underline" data-testid="edit-btn">Edit</a>
                <button class="text-red-500 hover:underline" onclick={() => remove(p)} data-testid="delete-btn">Delete</button>
              </div>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}
