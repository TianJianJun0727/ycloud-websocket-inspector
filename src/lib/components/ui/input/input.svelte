<script lang="ts">
    import type { HTMLInputAttributes } from 'svelte/elements';

    let { class: className, value = $bindable(), ...restProps }: HTMLInputAttributes = $props();
</script>

<input bind:value data-slot="input" class={className} {...restProps} />
