<script lang="ts">
    import type { HTMLButtonAttributes } from 'svelte/elements';
    import type { Snippet } from 'svelte';

    let {
        ref = $bindable(null),
        child,
        children,
        class: className,
        ...restProps
    }: HTMLButtonAttributes & {
        child?: Snippet<[{ props: Record<string, unknown> }]>;
        ref?: HTMLButtonElement | null;
    } = $props();

    const mergedProps = $derived({
        ...restProps,
        class: className,
        'data-slot': 'button',
    });
</script>

{#if child}
    {@render child({ props: mergedProps })}
{:else if children}
    <button {...mergedProps} bind:this={ref}>
        {@render children?.()}
    </button>
{/if}
