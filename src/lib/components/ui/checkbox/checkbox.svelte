<script lang="ts">
    import { Checkbox as CheckboxPrimitive } from 'bits-ui';

    let {
        ref = $bindable(null),
        checked = $bindable(false),
        indeterminate = $bindable(false),
        class: className,
        ...restProps
    }: Omit<CheckboxPrimitive.RootProps, 'children' | 'child'> = $props();
</script>

<CheckboxPrimitive.Root
    bind:ref
    data-slot="checkbox"
    class={className}
    bind:checked
    bind:indeterminate
    {...restProps}
/>
