<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { auth } from '$lib/stores/auth';
  import { cartCount } from '$lib/stores/cart';

  let search = $state('');

  function submitSearch(e: Event) {
    e.preventDefault();
    const q = search.trim();
    goto(q ? `/?search=${encodeURIComponent(q)}` : '/');
  }

  function logout() {
    auth.logout();
    goto('/');
  }

  // keep the search box in sync with the URL
  $effect(() => {
    search = page.url.searchParams.get('search') ?? '';
  });
</script>

<header class="sticky top-0 z-20 border-b border-gray-200 bg-white/80 backdrop-blur">
  <div class="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3.5">
    <a href="/" class="shrink-0 text-lg font-semibold tracking-tight" data-testid="logo">minishop</a>

    <form class="mx-auto w-full max-w-md" onsubmit={submitSearch}>
      <input
        type="search"
        placeholder="Search products…"
        bind:value={search}
        data-testid="search-input"
        class="w-full rounded-full border border-gray-300 bg-gray-50 px-4 py-2 text-sm outline-none focus:border-accent focus:bg-white"
      />
    </form>

    <nav class="flex shrink-0 items-center gap-3 text-sm">
      <a href="/cart" class="relative" data-testid="cart-link" aria-label="Cart">
        <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.5l1.5 12h12l1.5-9H5.25M9 20a1 1 0 1 0 0 .01M17 20a1 1 0 1 0 0 .01" />
        </svg>
        {#if $cartCount > 0}
          <span
            class="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-white"
            data-testid="cart-count"
          >{$cartCount}</span>
        {/if}
      </a>

      {#if $auth.user}
        {#if $auth.user.role === 'ADMIN'}
          <a href="/admin" class="text-accent hover:underline" data-testid="admin-link">Admin</a>
        {/if}
        <a href="/orders" class="hidden text-gray-600 hover:text-ink sm:inline" data-testid="orders-link">Orders</a>
        <span class="hidden text-gray-400 sm:inline" data-testid="user-name">{$auth.user.name}</span>
        <button class="text-gray-600 hover:text-ink" onclick={logout} data-testid="logout-btn">Logout</button>
      {:else}
        <a href="/login" class="text-gray-600 hover:text-ink" data-testid="login-link">Login</a>
      {/if}
    </nav>
  </div>
</header>
