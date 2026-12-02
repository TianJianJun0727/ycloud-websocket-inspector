<script lang="ts">
    import { Copy, Link as LinkIcon } from '@lucide/svelte';
    import { Button } from '@/lib/components/ui/button';
    import * as Popover from '@/lib/components/ui/popover';
    import type { ConnectionRecord } from '../../../types/capture';
    import { t } from '../language';

    let { connection }: { connection: ConnectionRecord } = $props();
    let open = $state(false);
    let feedback = $state<'copied' | 'copyFailed' | null>(null);
    let operation = 0;
    function changeOpen(value: boolean) {
        open = value;
        feedback = null;
        operation++;
    }
    async function copy(value: string) {
        const current = ++operation;
        try {
            await navigator.clipboard.writeText(value);
            if (current === operation) feedback = 'copied';
        } catch {
            if (current === operation) feedback = 'copyFailed';
        }
    }
</script>

<div class="frame-action">
    <Popover.Root bind:open={() => open, changeOpen}>
        <Popover.Trigger class="bare-button" aria-label={t('connectionAddresses')} title={t('connectionAddresses')}>
            <LinkIcon size={14} />
        </Popover.Trigger>
        <Popover.Content class="frame-action-popover addresses" aria-label={t('connectionAddresses')}>
            {#each [[t('socketAddress'), connection.url], [t('contextAddress'), connection.targetUrl]] as [label, url]}
                {#if url}
                    <div class="address-line">
                        <strong>{label}</strong>
                        <Button
                            type="button"
                            class="bare-button"
                            onclick={() => copy(url!)}
                            aria-label={t('copy') + ' · ' + label}
                            title={t('copy')}
                        >
                            <Copy size={14} />
                        </Button>
                        <code>{url}</code>
                    </div>
                {/if}
            {/each}
            <div role="status">{feedback ? t(feedback) : ''}</div>
        </Popover.Content>
    </Popover.Root>
</div>
