<script lang="ts">
  interface Props {
    variant?: 'primary' | 'secondary' | 'ghost';
    type?: 'button' | 'submit';
    disabled?: boolean;
    href?: string;
    testid?: string;
    onclick?: () => void;
    children?: import('svelte').Snippet;
  }
  let {
    variant = 'primary',
    type = 'button',
    disabled = false,
    href,
    testid,
    onclick,
    children,
  }: Props = $props();

  const base =
    'inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
  const variants: Record<string, string> = {
    primary: 'bg-ink text-white hover:bg-gray-800',
    secondary: 'border border-gray-300 bg-white text-ink hover:bg-gray-50',
    ghost: 'text-gray-600 hover:text-ink',
  };
  const cls = `${base} ${variants[variant]}`;
</script>

{#if href}
  <a {href} class={cls} data-testid={testid}>{@render children?.()}</a>
{:else}
  <button {type} {disabled} class={cls} data-testid={testid} {onclick}>{@render children?.()}</button>
{/if}
