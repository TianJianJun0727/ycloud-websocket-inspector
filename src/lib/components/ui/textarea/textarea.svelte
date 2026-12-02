<script lang="ts">
    import type { HTMLTextareaAttributes } from 'svelte/elements';

    let {
        ref = $bindable(null),
        value = $bindable(),
        class: className,
        'data-slot': dataSlot = 'textarea',
        ...restProps
    }: HTMLTextareaAttributes & { ref?: HTMLTextAreaElement | null } = $props();
</script>

<textarea bind:this={ref} data-slot={dataSlot} class={className} bind:value {...restProps}></textarea>
