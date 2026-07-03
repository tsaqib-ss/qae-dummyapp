<script lang="ts">
  import { cart, cartTotal } from '$lib/stores/cart';
  import Button from '$lib/components/Button.svelte';
  import { formatPrice } from '@qae/shared';
</script>

<svelte:head><title>Cart — minishop</title></svelte:head>

<h1 class="mb-6 text-2xl font-semibold tracking-tight">Your cart</h1>

{#if $cart.length === 0}
  <div class="rounded-xl border border-gray-200 bg-white p-10 text-center" data-testid="cart-empty">
    <p class="text-gray-500">Your cart is empty.</p>
    <div class="mt-4"><Button href="/" variant="secondary">Browse products</Button></div>
  </div>
{:else}
  <div class="grid gap-8 lg:grid-cols-3">
    <div class="lg:col-span-2">
      <ul class="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white" data-testid="cart-items">
        {#each $cart as item (item.productId)}
          <li class="flex items-center gap-4 p-4" data-testid="cart-item" data-slug={item.slug}>
            <img src={item.imageUrl} alt={item.name} class="h-16 w-16 rounded-lg object-cover" />
            <div class="min-w-0 flex-1">
              <a href="/product/{item.slug}" class="truncate text-sm font-medium hover:underline">{item.name}</a>
              <p class="text-sm text-gray-500">{formatPrice(item.priceCents)}</p>
            </div>
            <div class="flex items-center rounded-lg border border-gray-300">
              <button class="px-2.5 py-1.5" onclick={() => cart.setQty(item.productId, item.qty - 1)} data-testid="item-dec" aria-label="Decrease">−</button>
              <span class="w-8 text-center text-sm" data-testid="item-qty">{item.qty}</span>
              <button class="px-2.5 py-1.5" onclick={() => cart.setQty(item.productId, item.qty + 1)} data-testid="item-inc" aria-label="Increase">+</button>
            </div>
            <p class="w-20 text-right text-sm font-semibold" data-testid="item-subtotal">{formatPrice(item.priceCents * item.qty)}</p>
            <button class="text-gray-400 hover:text-red-500" onclick={() => cart.remove(item.productId)} data-testid="item-remove" aria-label="Remove">✕</button>
          </li>
        {/each}
      </ul>
    </div>

    <aside class="h-fit rounded-xl border border-gray-200 bg-white p-6">
      <h2 class="text-sm font-medium text-gray-500">Summary</h2>
      <div class="mt-4 flex items-center justify-between text-lg font-semibold">
        <span>Total</span>
        <span data-testid="cart-total">{formatPrice($cartTotal)}</span>
      </div>
      <div class="mt-6">
        <Button href="/checkout" testid="checkout-btn">Checkout</Button>
      </div>
    </aside>
  </div>
{/if}
