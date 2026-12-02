<script lang="ts">
    import type { HTMLAttributes } from 'svelte/elements';

    let {
        ref = $bindable(null),
        class: className,
        children,
        ...restProps
    }: HTMLAttributes<HTMLTableSectionElement> & { ref?: HTMLTableSectionElement | null } = $props();
</script>

<tbody bind:this={ref} data-slot="table-body" class={className} {...restProps}>
    {@render children?.()}
</tbody>
