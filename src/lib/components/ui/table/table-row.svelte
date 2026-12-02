<script lang="ts">
    import type { HTMLAttributes } from 'svelte/elements';

    let {
        ref = $bindable(null),
        class: className,
        children,
        ...restProps
    }: HTMLAttributes<HTMLTableRowElement> & { ref?: HTMLTableRowElement | null } = $props();
</script>

<tr bind:this={ref} data-slot="table-row" class={className} {...restProps}>
    {@render children?.()}
</tr>
