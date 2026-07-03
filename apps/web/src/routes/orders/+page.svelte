<script lang="ts">
  import { goto } from '$app/navigation';
  import { api } from '$lib/api';
  import { auth } from '$lib/stores/auth';
  import { formatPrice, type Order } from '@qae/shared';

  let orders = $state<Order[]>([]);
  let loading = $state(true);
  let error = $state('');

  $effect(() => {
    if (!$auth.token) {
      goto('/login?redirect=/orders');
      return;
    }
    api
      .orders()
      .then((o) => (orders = o))
      .catch((e) => (error = (e as Error).message))
      .finally(() => (loading = false));
  });

  function fmtDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
</script>

<svelte:head><title>Orders — minishop</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold tracking-tight">Order history</h1>

{#if loading}
  <p class="text-sm text-gray-400" data-testid="loading">Loading…</p>
{:else if error}
  <p class="rounded-lg bg-red-50 p-4 text-sm text-red-600" data-testid="error">{error}</p>
{:else if orders.length === 0}
  <p class="text-sm text-gray-500" data-testid="orders-empty">No orders yet.</p>
{:else}
  <ul class="space-y-3" data-testid="orders-list">
    {#each orders as order (order.id)}
      <li>
        <a
          href="/orders/{order.id}"
          class="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 hover:shadow-sm"
          data-testid="order-row"
        >
          <div>
            <p class="font-mono text-xs text-gray-400">#{order.id.slice(-8)}</p>
            <p class="mt-1 text-sm text-gray-600">{fmtDate(order.createdAt)} · {order.items.length} item(s)</p>
          </div>
          <div class="text-right">
            <p class="font-semibold">{formatPrice(order.totalCents)}</p>
            <span class="text-xs uppercase tracking-wide text-green-600">{order.status}</span>
          </div>
        </a>
      </li>
    {/each}
  </ul>
{/if}
