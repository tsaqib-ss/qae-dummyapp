<script lang="ts">
  import Button from './Button.svelte';
  import Input from './Input.svelte';
  import type { Category, Product, ProductInput } from '@qae/shared';

  interface Props {
    categories: Category[];
    initial?: Product | null;
    submitLabel?: string;
    onSubmit: (values: ProductInput) => Promise<void>;
  }
  let { categories, initial = null, submitLabel = 'Save', onSubmit }: Props = $props();

  let name = $state(initial?.name ?? '');
  let slug = $state(initial?.slug ?? '');
  let description = $state(initial?.description ?? '');
  let priceDollars = $state(initial ? (initial.priceCents / 100).toFixed(2) : '');
  let imageUrl = $state(initial?.imageUrl ?? 'https://picsum.photos/seed/new/600/600');
  let stock = $state(initial?.stock ?? 0);
  let categoryId = $state(initial?.category.id ?? '');

  let error = $state('');
  let saving = $state(false);

  // Auto-suggest slug from name when creating (not when editing existing).
  $effect(() => {
    if (!initial && name && !slugTouched) {
      slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }
  });
  let slugTouched = $state(false);

  async function submit(e: Event) {
    e.preventDefault();
    error = '';
    const priceCents = Math.round(parseFloat(priceDollars || '0') * 100);
    if (!categoryId) {
      error = 'Please pick a category';
      return;
    }
    saving = true;
    try {
      await onSubmit({ name, slug, description, priceCents, imageUrl, stock: Number(stock), categoryId });
    } catch (err) {
      error = (err as Error).message;
    } finally {
      saving = false;
    }
  }
</script>

<form class="max-w-xl space-y-4" onsubmit={submit}>
  <Input label="Name" bind:value={name} required testid="f-name" />

  <div oninput={() => (slugTouched = true)} role="none">
    <Input label="Slug" bind:value={slug} required testid="f-slug" />
  </div>

  <label class="block">
    <span class="mb-1.5 block text-sm font-medium text-gray-700">Description</span>
    <textarea
      bind:value={description}
      required
      rows="3"
      data-testid="f-description"
      class="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-accent"
    ></textarea>
  </label>

  <div class="grid grid-cols-2 gap-4">
    <Input label="Price (USD)" type="number" bind:value={priceDollars} required testid="f-price" />
    <label class="block">
      <span class="mb-1.5 block text-sm font-medium text-gray-700">Stock</span>
      <input
        type="number"
        bind:value={stock}
        min="0"
        required
        data-testid="f-stock"
        class="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-accent"
      />
    </label>
  </div>

  <Input label="Image URL" bind:value={imageUrl} required testid="f-image" />

  <label class="block">
    <span class="mb-1.5 block text-sm font-medium text-gray-700">Category</span>
    <select
      bind:value={categoryId}
      required
      data-testid="f-category"
      class="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
    >
      <option value="" disabled>Select a category…</option>
      {#each categories as c (c.id)}
        <option value={c.id}>{c.name}</option>
      {/each}
    </select>
  </label>

  {#if error}
    <p class="rounded-lg bg-red-50 p-3 text-sm text-red-600" data-testid="form-error">{error}</p>
  {/if}

  <Button type="submit" disabled={saving} testid="f-submit">
    {saving ? 'Saving…' : submitLabel}
  </Button>
</form>
