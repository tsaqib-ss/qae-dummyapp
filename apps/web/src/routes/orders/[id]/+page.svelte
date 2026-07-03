<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '$lib/api';
  import { auth } from '$lib/stores/auth';
  import { formatPrice, type Order } from '@qae/shared';

  let order = $state<Order | null>(null);
  let loading = $state(true);
  let error = $state('');

  $effect(() => {
    if (!$auth.token) {
      goto(`/login?redirect=/orders/${page.params.id}`);
      return;
    }
    api
      .order(page.params.id)
      .then((o) => (order = o))
      .catch((e) => (error = (e as Error).message))
      .finally(() => (loading = false));
  });
</script>

<svelte:head><title>Order — minishop</title></svelte:head>

<a href="/orders" class="mb-6 inline-block text-sm text-gray-500 hover:text-ink">← All orders</a>

{#if loading}
  <p class="text-sm text-gray-400" data-testid="loading">Loading…</p>
{:else if error}
  <p class="rounded-lg bg-red-50 p-4 text-sm text-red-600" data-testid="error">{error}</p>
{:else if order}
  <div class="rounded-xl border border-gray-200 bg-white p-6" data-testid="order-detail">
    <div class="flex items-center justify-between border-b border-gray-100 pb-4">
      <div>
        <h1 class="text-lg font-semibold">Order confirmed</h1>
        <p class="mt-1 font-mono text-xs text-gray-400" data-testid="order-id">#{order.id}</p>
      </div>
      <span class="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-green-600" data-testid="order-status">{order.status}</span>
    </div>

    <ul class="divide-y divide-gray-100">
      {#each order.items as item (item.id)}
        <li class="flex justify-between py-3 text-sm" data-testid="order-item">
          <span class="text-gray-600">{item.name} × {item.qty}</span>
          <span class="font-medium">{formatPrice(item.priceCents * item.qty)}</span>
        </li>
      {/each}
    </ul>

    <div class="flex justify-between border-t border-gray-100 pt-4 text-lg font-semibold">
      <span>Total</span>
      <span data-testid="order-total">{formatPrice(order.totalCents)}</span>
    </div>

    <div class="mt-6 text-sm text-gray-500">
      <p class="font-medium text-gray-700">Shipping to</p>
      <p>{order.shippingName}</p>
      <p>{order.shippingAddress}</p>
    </div>
  </div>
{/if}
