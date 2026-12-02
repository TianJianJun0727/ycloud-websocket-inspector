<script lang="ts">
    import type { HTMLInputAttributes } from 'svelte/elements';

    let {
        ref = $bindable(null),
        class: className,
        value = $bindable(),
        ...restProps
    }: HTMLInputAttributes & { ref?: HTMLInputElement | null } = $props();
</script>

<input bind:this={ref} bind:value data-slot="input" class={className} {...restProps} />
