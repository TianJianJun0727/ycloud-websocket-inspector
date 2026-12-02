<script lang="ts">
    import { Switch as SwitchPrimitive } from 'bits-ui';

    let {
        ref = $bindable(null),
        class: className,
        checked = $bindable(false),
        size = 'default',
        ...restProps
    }: Omit<SwitchPrimitive.RootProps, 'children' | 'child'> & {
        size?: 'sm' | 'default';
    } = $props();
</script>

<SwitchPrimitive.Root bind:ref bind:checked data-slot="switch" data-size={size} class={className} {...restProps}>
    <SwitchPrimitive.Thumb data-slot="switch-thumb" />
</SwitchPrimitive.Root>
