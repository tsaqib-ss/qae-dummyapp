<script lang="ts">
  import { goto } from '$app/navigation';
  import { api } from '$lib/api';
  import { auth } from '$lib/stores/auth';
  import { cart, cartTotal } from '$lib/stores/cart';
  import Button from '$lib/components/Button.svelte';
  import Input from '$lib/components/Input.svelte';
  import { formatPrice } from '@qae/shared';

  let shippingName = $state('');
  let shippingAddress = $state('');
  let submitting = $state(false);
  let error = $state('');

  // Guard: require login, and prefill name.
  $effect(() => {
    if (!$auth.token) {
      goto('/login?redirect=/checkout');
    } else if (!shippingName && $auth.user) {
      shippingName = $auth.user.name;
    }
  });

  async function submit(e: Event) {
    e.preventDefault();
    error = '';
    submitting = true;
    try {
      const order = await api.createOrder({
        shippingName,
        shippingAddress,
        items: $cart.map((i) => ({ productId: i.productId, qty: i.qty })),
      });
      cart.clear();
      goto(`/orders/${order.id}`);
    } catch (e) {
      error = (e as Error).message;
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head><title>Checkout — minishop</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold tracking-tight">Checkout</h1>

{#if $cart.length === 0}
  <div class="rounded-xl border border-gray-200 bg-white p-10 text-center" data-testid="checkout-empty">
    <p class="text-gray-500">Your cart is empty.</p>
    <div class="mt-4"><Button href="/" variant="secondary">Browse products</Button></div>
  </div>
{:else}
  <div class="grid gap-8 lg:grid-cols-3">
    <form class="space-y-4 lg:col-span-2" onsubmit={submit}>
      <div class="rounded-xl border border-gray-200 bg-white p-6">
        <h2 class="mb-4 text-sm font-medium text-gray-500">Shipping</h2>
        <div class="space-y-4">
          <Input label="Full name" bind:value={shippingName} required testid="ship-name" />
          <Input label="Address" bind:value={shippingAddress} required testid="ship-address" />
        </div>
      </div>

      {#if error}
        <p class="rounded-lg bg-red-50 p-3 text-sm text-red-600" data-testid="checkout-error">{error}</p>
      {/if}

      <Button type="submit" disabled={submitting} testid="place-order">
        {submitting ? 'Placing order…' : 'Place order'}
      </Button>
    </form>

    <aside class="h-fit rounded-xl border border-gray-200 bg-white p-6">
      <h2 class="text-sm font-medium text-gray-500">Summary</h2>
      <ul class="mt-4 space-y-2 text-sm">
        {#each $cart as item (item.productId)}
          <li class="flex justify-between gap-2">
            <span class="truncate text-gray-600">{item.name} × {item.qty}</span>
            <span>{formatPrice(item.priceCents * item.qty)}</span>
          </li>
        {/each}
      </ul>
      <div class="mt-4 flex justify-between border-t border-gray-200 pt-4 text-lg font-semibold">
        <span>Total</span>
        <span data-testid="checkout-total">{formatPrice($cartTotal)}</span>
      </div>
    </aside>
  </div>
{/if}
