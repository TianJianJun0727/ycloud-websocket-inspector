<script lang="ts">
    import { Label as LabelPrimitive } from 'bits-ui';
    import type { ComponentProps } from 'svelte';

    let {
        ref = $bindable(null),
        class: className,
        ...restProps
    }: ComponentProps<typeof LabelPrimitive.Root> = $props();
</script>

<LabelPrimitive.Root bind:ref data-slot="label" class={className} {...restProps} />
