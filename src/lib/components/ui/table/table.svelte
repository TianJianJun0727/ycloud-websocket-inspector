<script lang="ts">
    import type { HTMLTableAttributes } from 'svelte/elements';

    let {
        ref = $bindable(null),
        class: className,
        children,
        ...restProps
    }: HTMLTableAttributes & { ref?: HTMLTableElement | null } = $props();
</script>

<table bind:this={ref} data-slot="table" class={className} {...restProps}>
    {@render children?.()}
</table>
