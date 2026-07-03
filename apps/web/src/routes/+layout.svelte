<script lang="ts">
  import '../app.css';
  import Header from '$lib/components/Header.svelte';
  let { children } = $props();
</script>

<div class="flex min-h-screen flex-col">
  <Header />
  <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
    {@render children?.()}
  </main>
  <footer class="border-t border-gray-200 py-6 text-center text-xs text-gray-400">
    minishop · demo store for QA
  </footer>
</div>
