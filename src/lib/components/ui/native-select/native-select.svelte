<script lang="ts">
    import { ChevronDown } from '@lucide/svelte';
    import type { HTMLSelectAttributes } from 'svelte/elements';
    let { value = $bindable(), children, ...props }: HTMLSelectAttributes = $props();
</script>

<span data-slot="native-select-wrapper" class="inspector-select">
    <select data-slot="native-select" bind:value {...props}>{@render children?.()}</select>
    <ChevronDown size={15} aria-hidden="true" data-slot="native-select-icon" />
</span>
