<script lang="ts">
    import type { HTMLAttributes } from 'svelte/elements';

    let {
        ref = $bindable(null),
        class: className,
        children,
        ...restProps
    }: HTMLAttributes<HTMLTableSectionElement> & { ref?: HTMLTableSectionElement | null } = $props();
</script>

<thead bind:this={ref} data-slot="table-header" class={className} {...restProps}>
    {@render children?.()}
</thead>
