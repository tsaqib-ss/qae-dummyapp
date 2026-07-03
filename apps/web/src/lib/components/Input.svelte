<script lang="ts">
  interface Props {
    label: string;
    type?: string;
    value: string;
    placeholder?: string;
    testid?: string;
    required?: boolean;
    autocomplete?: string;
  }
  let {
    label,
    type = 'text',
    value = $bindable(),
    placeholder = '',
    testid,
    required = false,
    autocomplete,
  }: Props = $props();
</script>

<label class="block">
  <span class="mb-1.5 block text-sm font-medium text-gray-700">{label}</span>
  <input
    {type}
    {placeholder}
    {required}
    {autocomplete}
    bind:value
    data-testid={testid}
    class="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-accent"
  />
</label>
