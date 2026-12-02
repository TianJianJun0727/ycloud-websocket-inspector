<script lang="ts">
    import type { HTMLThAttributes } from 'svelte/elements';

    let {
        ref = $bindable(null),
        class: className,
        children,
        ...restProps
    }: HTMLThAttributes & { ref?: HTMLTableCellElement | null } = $props();
</script>

<th bind:this={ref} data-slot="table-head" class={className} {...restProps}>
    {@render children?.()}
</th>
