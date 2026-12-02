<script lang="ts">
    import * as ResizablePrimitive from 'paneforge';

    let {
        ref = $bindable(null),
        class: className,
        withHandle = false,
        ...restProps
    }: Omit<ResizablePrimitive.PaneResizerProps, 'children' | 'child'> & {
        withHandle?: boolean;
    } = $props();
</script>

<ResizablePrimitive.PaneResizer bind:ref data-slot="resizable-handle" class={className} {...restProps}>
    {#if withHandle}
        <div class="cn-resizable-handle-icon z-10 flex shrink-0"></div>
    {/if}
</ResizablePrimitive.PaneResizer>
