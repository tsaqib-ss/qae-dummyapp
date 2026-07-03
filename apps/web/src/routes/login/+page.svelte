<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '$lib/api';
  import { auth } from '$lib/stores/auth';
  import Button from '$lib/components/Button.svelte';
  import Input from '$lib/components/Input.svelte';

  let email = $state('');
  let password = $state('');
  let error = $state('');
  let submitting = $state(false);

  async function submit(e: Event) {
    e.preventDefault();
    error = '';
    submitting = true;
    try {
      const res = await api.login({ email, password });
      auth.setSession(res.token, res.user);
      const redirect = page.url.searchParams.get('redirect') ?? '/';
      goto(redirect);
    } catch (e) {
      error = (e as Error).message;
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head><title>Login — minishop</title></svelte:head>

<div class="mx-auto max-w-sm">
  <h1 class="mb-6 text-2xl font-semibold tracking-tight">Log in</h1>
  <form class="space-y-4 rounded-xl border border-gray-200 bg-white p-6" onsubmit={submit}>
    <Input label="Email" type="email" bind:value={email} required autocomplete="email" testid="email" />
    <Input label="Password" type="password" bind:value={password} required autocomplete="current-password" testid="password" />
    {#if error}
      <p class="rounded-lg bg-red-50 p-3 text-sm text-red-600" data-testid="auth-error">{error}</p>
    {/if}
    <Button type="submit" disabled={submitting} testid="login-submit">
      {submitting ? 'Logging in…' : 'Log in'}
    </Button>
  </form>
  <p class="mt-4 text-center text-sm text-gray-500">
    No account? <a href="/register" class="font-medium text-accent hover:underline" data-testid="to-register">Register</a>
  </p>
  <p class="mt-2 text-center text-xs text-gray-400">Demo: demo@example.com / password123</p>
</div>
