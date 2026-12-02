<script lang="ts">
    import { Popover as PopoverPrimitive } from 'bits-ui';
    let { ref = $bindable(null), ...props }: PopoverPrimitive.ContentStaticProps = $props();
</script>

<PopoverPrimitive.ContentStatic bind:ref data-slot="popover-content" trapFocus={false} {...props} />
