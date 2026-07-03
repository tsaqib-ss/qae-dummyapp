<script lang="ts">
  import { goto } from '$app/navigation';
  import { auth } from '$lib/stores/auth';

  let { children } = $props();

  // Guard: only admins. Non-admins bounced out.
  $effect(() => {
    if (!$auth.token) {
      goto('/login?redirect=/admin');
    } else if ($auth.user && $auth.user.role !== 'ADMIN') {
      goto('/');
    }
  });

  const isAdmin = $derived($auth.user?.role === 'ADMIN');
</script>

{#if isAdmin}
  <div class="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
    <div>
      <p class="text-xs uppercase tracking-wide text-gray-400">CMS</p>
      <a href="/admin" class="text-xl font-semibold tracking-tight">Product admin</a>
    </div>
    <a href="/" class="text-sm text-gray-500 hover:text-ink">← Store</a>
  </div>
  {@render children?.()}
{:else}
  <p class="text-sm text-gray-400" data-testid="admin-guard">Checking access…</p>
{/if}
