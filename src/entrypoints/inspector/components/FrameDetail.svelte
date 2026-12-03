<script lang="ts">
    import { tick } from 'svelte';
    import { Button } from '@/lib/components/ui/button';
    import { Copy, FlaskConical, ListTree, X } from '@lucide/svelte';

    import { t } from '../language';
    import { formatByteSize } from '../../../lib/frame-utils';
    import type { ConnectionRecord, FrameRecord } from '../../../types/capture';
    import { displayConnection, displayUrl, formatClock, targetTypeLabel } from '../inspector-helpers';

    interface FrameDetailProps {
        closeButton?: HTMLButtonElement | null;
        copied: boolean;
        connection?: ConnectionRecord;
        formattedPayload: string;
        frame: FrameRecord;
        showMetadata: boolean;
        canViewContext: boolean;
        onContext: () => void;
        canDraft: boolean;
        hasDraft: boolean;
        onDraft: () => void;
        onClose: () => void;
        onCopy: () => void;
    }

    /** 生成详情面板所需的固定元数据。 */
    const getMetadata = (frame: FrameRecord, connection: ConnectionRecord | undefined): Array<[string, string]> => [
        [t('time'), formatClock(frame.receivedAt)],
        ...(connection &&
        (connection.targetType === 'page' || connection.targetType === 'worker') &&
        typeof connection.tabId === 'number'
            ? ([[t('tabId'), String(connection.tabId)]] as Array<[string, string]>)
            : []),
        [t('direction'), frame.direction === 'received' ? t('directionReceived') : t('directionSent')],
        ...(frame.simulation
            ? ([
                  [
                      t('source'),
                      frame.simulation === 'send'
                          ? t('simulatedSend')
                          : frame.simulation === 'receive'
                            ? t('simulatedReceive')
                            : t('simulatedEvent'),
                  ],
              ] as Array<[string, string]>)
            : []),
        [t('size'), formatByteSize(frame.payloadBytes)],
        ['Opcode', `${frame.opcode}${frame.opcode === 1 ? ` (${t('text')})` : ''}`],
        [t('requestId'), frame.requestId],
    ];

    /** 按需展示选中消息，并允许用户手动关闭详情面板。 */
    let {
        closeButton = $bindable(null),
        copied,
        connection,
        formattedPayload,
        frame,
        showMetadata,
        onClose,
        onCopy,
        canDraft,
        canViewContext,
        onContext,
        hasDraft,
        onDraft,
    }: FrameDetailProps = $props();
    let tab = $state.raw<'payload' | 'raw'>('payload');
    let panel: HTMLElement;
    let confirming = $state('');
    const draftKey = $derived(frame.id + '@' + connection?.key);
    let keepButton = $state<HTMLButtonElement | null>(null);
    let draftButton = $state<HTMLButtonElement | null>(null);
</script>

<svelte:window
    onkeydown={(event) => {
        if (!(event.target instanceof Node) || !panel.contains(event.target)) return;
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
    }}
/>
<aside bind:this={panel} class="frame-detail">
    <section class="detail-section">
        <div class="detail-heading">
            <h2>{t('messageDetails')}</h2>
            <Button
                bind:ref={closeButton}
                class="bare-button"
                onclick={onClose}
                aria-label={t('closeDetails')}
                title={t('closeDetails')}
                type="button"
            >
                <X size={17} />
            </Button>
        </div>
        <dl class="detail-list">
            {#each getMetadata(frame, connection) as [label, value] (label)}<div>
                    <dt>{label}</dt>
                    <dd class={label === t('direction') ? `direction-${frame.direction}` : ''}>{value}</dd>
                </div>{/each}
        </dl>
    </section>
    <section class="payload-section">
        <div class="detail-tabs">
            <Button class={tab === 'payload' ? 'is-active' : ''} onclick={() => (tab = 'payload')} type="button">
                {t('payload')}
            </Button>
            <Button class={tab === 'raw' ? 'is-active' : ''} onclick={() => (tab = 'raw')} type="button">
                {t('raw')}
            </Button>
            <Button class="copy-button" onclick={onCopy} type="button">
                <Copy size={14} />
                {copied ? t('copied') : t('copy')}
            </Button>
        </div>
        <pre>{tab === 'raw' ? frame.payloadData : formattedPayload}</pre>
        {#if canViewContext}<Button type="button" class="frame-draft-button context-open" onclick={onContext}>
                <ListTree size={14} />{t('viewContext')}
            </Button>{/if}
        {#if canDraft}
            {#if confirming === draftKey && hasDraft}
                <div class="draft-confirm">
                    <p role="status">{t('replaceDraft')}</p>
                    <Button
                        type="button"
                        class="draft-keep"
                        bind:ref={keepButton}
                        onclick={async () => {
                            confirming = '';
                            await tick();
                            draftButton?.focus();
                        }}
                    >
                        {t('keepDraft')}
                    </Button>
                    <Button type="button" class="draft-replace" onclick={onDraft}>{t('confirmReplaceDraft')}</Button>
                </div>
            {:else}
                <Button
                    type="button"
                    bind:ref={draftButton}
                    class="frame-draft-button"
                    onclick={async () => {
                        if (hasDraft) {
                            confirming = draftKey;
                            await tick();
                            keepButton?.focus();
                        } else onDraft();
                    }}
                >
                    <FlaskConical size={14} aria-hidden="true" />{t('useAsDraft')}
                </Button>
            {/if}
        {/if}
    </section>
    {#if showMetadata}<section class="detail-section metadata-section">
            <h2>{t('metadata')}</h2>
            <dl class="detail-list wide">
                <div>
                    <dt>WebSocket</dt>
                    <dd title={frame.socketUrl}>{frame.socketUrl || displayConnection(frame)}</dd>
                </div>
                <div>
                    <dt>{targetTypeLabel(frame.targetType)}</dt>
                    <dd title={frame.targetUrl}>{displayUrl(frame.targetUrl)}</dd>
                </div>
                <div>
                    <dt>{t('connectionId')}</dt>
                    <dd>{frame.requestId}</dd>
                </div>
            </dl>
        </section>{/if}
</aside>
