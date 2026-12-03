<script lang="ts">
    import ConnectionAddresses from './ConnectionAddresses.svelte';
    import * as Popover from '@/lib/components/ui/popover';
    import { Input } from '@/lib/components/ui/input';
    import { Button } from '@/lib/components/ui/button';
    import {
        ArrowDown,
        ArrowUp,
        ChevronDown,
        X,
        Download,
        FlaskConical,
        ListEnd,
        Pin,
        ArrowLeft,
        Search,
        Trash2,
    } from '@lucide/svelte';

    import { type MessageKey, t } from '../language';
    import type { CaptureDiagnostic, ConnectionFilter, ConnectionRecord } from '../../../types/capture';
    import { connectionStateLabel, displayConnection } from '../inspector-helpers';

    interface FrameToolbarProps {
        activeFilter: ConnectionFilter;
        captureError?: CaptureDiagnostic;
        disconnected: boolean;
        followLatest: boolean;
        pinned: boolean;
        inContext: boolean;
        onTogglePin: () => void;
        onReturn: () => void;
        selectedConnection: string | null;
        selectedConnectionData?: ConnectionRecord;
        selectedFrameCount: number;
        storageError?: CaptureDiagnostic;
        onClear: () => void;
        onExport: (format: 'json' | 'ndjson') => void;
        matchingFrameCount: number;
        onResetFilter: () => void;
        onFilterChange: <Key extends keyof ConnectionFilter>(name: Key, value: ConnectionFilter[Key]) => void;
        onFollowLatestChange: (value: boolean) => void;
        onOpenSimulator: () => void;
    }

    const DIRECTIONS: Array<{ value: ConnectionFilter['direction']; label: MessageKey; icon?: typeof ArrowDown }> = [
        { value: 'all', label: 'all' },
        { value: 'received', label: 'received', icon: ArrowDown },
        { value: 'sent', label: 'sent', icon: ArrowUp },
    ];

    /** 在紧凑单行工具栏中展示连接上下文和全部消息操作。 */
    let {
        activeFilter,
        captureError,
        disconnected,
        followLatest,
        pinned,
        inContext,
        onTogglePin,
        onReturn,
        selectedConnection,
        selectedConnectionData,
        selectedFrameCount,
        storageError,
        onClear,
        onExport,
        matchingFrameCount,
        onResetFilter,
        onFilterChange,
        onFollowLatestChange,
        onOpenSimulator,
    }: FrameToolbarProps = $props();
    let searchInput = $state<HTMLInputElement | null>(null);
    let exportOpen = $state(false);
    const filtering = $derived(Boolean(activeFilter.search) || activeFilter.direction !== 'all');
    function searchShortcut(event: KeyboardEvent) {
        if (
            !selectedConnection ||
            event.isComposing ||
            event.defaultPrevented ||
            event.altKey ||
            event.metaKey ||
            event.ctrlKey ||
            event.key !== '/'
        )
            return;
        if (!(event.target instanceof Element) || !event.target.closest('tr[data-frame-id], .connection-item')) return;
        event.preventDefault();
        searchInput?.focus();
    }
</script>

<svelte:window onkeydown={searchShortcut} />

<div class="frame-toolbar">
    <div class="frame-summary">
        <strong title={selectedConnectionData?.url || selectedConnectionData?.targetUrl}>
            {selectedConnectionData ? displayConnection(selectedConnectionData) : t('noConnection')}
        </strong>
        {#if selectedConnectionData && (selectedConnectionData.url || selectedConnectionData.targetUrl)}{#key selectedConnectionData.key}<ConnectionAddresses
                    connection={selectedConnectionData}
                />{/key}{/if}
        {#if selectedConnectionData && (selectedConnectionData.targetType === 'page' || selectedConnectionData.targetType === 'worker') && typeof selectedConnectionData.tabId === 'number'}<span
                class={`connection-target-badge target-${selectedConnectionData.targetType} frame-tab-id`}
            >
                {selectedConnectionData.tabId}
            </span>{/if}
        {#if filtering}<span class="result-count" title={t('matchingFrames')} aria-label={t('matchingFrames')}>
                {matchingFrameCount} / {selectedFrameCount}
            </span>{/if}
        <span class={`frame-connection-status${disconnected ? ' is-error' : ''}`}>
            <span
                aria-hidden="true"
                class={`connection-dot status-${disconnected ? 'closed' : (selectedConnectionData?.status ?? 'closed')}`}
            ></span>
            {disconnected
                ? t('backgroundDisconnected')
                : selectedConnectionData
                  ? connectionStateLabel(selectedConnectionData)
                  : t('disconnected')}
        </span>
        {#if storageError || captureError}
            <span class="frame-connection-status is-error" title={(storageError ?? captureError)?.message}>
                {storageError ? t('storageError') : t('captureError')}
            </span>
        {/if}
    </div>
    <div class="toolbar-controls">
        <div class="toolbar-query-group">
            {#if inContext}<Button class="context-return" onclick={onReturn} type="button">
                    <ArrowLeft size={14} />{t('returnResults')}
                </Button>{:else}
                <div class="search-field">
                    <Search size={15} />
                    <Input
                        bind:ref={searchInput}
                        aria-label={t('searchMessages')}
                        title={t('searchMessages') + ' (/)'}
                        onkeydown={(event) => {
                            if (event.key === 'Escape' && filtering && !event.isComposing) {
                                event.preventDefault();
                                onResetFilter();
                            }
                        }}
                        disabled={!selectedConnection}
                        oninput={(event) => onFilterChange('search', event.currentTarget.value)}
                        placeholder={t('searchMessages')}
                        value={activeFilter.search}
                    />
                    <Button
                        type="button"
                        class="filter-pin"
                        aria-pressed={pinned}
                        aria-label={t('pinSearch')}
                        title={t('pinSearch')}
                        disabled={!selectedConnection}
                        onclick={onTogglePin}
                    >
                        <Pin size={14} />
                    </Button>
                </div>
                {#if filtering}<Button
                        type="button"
                        class="bare-button"
                        aria-label={t('resetMessageFilters')}
                        title={t('resetMessageFilters')}
                        onclick={() => {
                            onResetFilter();
                            searchInput?.focus();
                        }}
                    >
                        <X size={14} />
                    </Button>{/if}
                <div class="segmented-control">
                    {#each DIRECTIONS as { value, label, icon: Icon } (value)}<Button
                            class={activeFilter.direction === value ? 'is-active' : ''}
                            disabled={!selectedConnection}
                            onclick={() => onFilterChange('direction', value)}
                            type="button"
                        >
                            {#if Icon}<Icon size={14} />{/if}
                            {t(label)}
                        </Button>{/each}
                </div>{/if}
        </div>
        <Button
            aria-label={t('openSimulator')}
            class="icon-button compact"
            data-tooltip={t('simulateMessage')}
            disabled={disconnected || !selectedConnectionData || selectedConnectionData.status !== 'open'}
            onclick={onOpenSimulator}
            title={t('openSimulator')}
            type="button"
        >
            <FlaskConical size={15} />
        </Button>
        <Button
            aria-label={followLatest ? t('stopFollowingMessages') : t('followMessages')}
            aria-pressed={followLatest}
            class={`icon-button compact${followLatest ? ' is-active' : ''}`}
            data-tooltip={followLatest ? t('stopFollowing') : t('followLatest')}
            disabled={!selectedConnection}
            onclick={() => onFollowLatestChange(!followLatest)}
            title={followLatest ? t('stopFollowingMessages') : t('followMessages')}
            type="button"
        >
            <ListEnd size={15} />
        </Button>
        <Button
            aria-label={t('clearConnection')}
            class="icon-button compact"
            data-tooltip={t('deleteMessages')}
            disabled={!selectedConnection || selectedFrameCount === 0}
            onclick={onClear}
            title={t('clearConnection')}
            type="button"
        >
            <Trash2 size={15} />
        </Button>
        <div class="frame-action export-actions">
            <Button
                aria-label={t('exportConnection')}
                class="icon-button compact"
                data-tooltip={t('exportMessages')}
                disabled={!matchingFrameCount}
                onclick={() => onExport('json')}
                title={t('exportConnection')}
                type="button"
            >
                <Download size={15} />
            </Button>
            <Popover.Root bind:open={exportOpen}>
                <Popover.Trigger
                    disabled={!matchingFrameCount}
                    class="icon-button compact export-choice"
                    aria-label={t('exportFormat')}
                    title={t('exportFormat')}
                >
                    <ChevronDown size={12} />
                </Popover.Trigger>
                <Popover.Content class="frame-action-popover export-menu" aria-label={t('exportFormat')}>
                    {#each ['json', 'ndjson'] as const as format}
                        <Button
                            type="button"
                            disabled={!matchingFrameCount}
                            onclick={() => {
                                exportOpen = false;
                                onExport(format);
                            }}
                        >
                            {format.toUpperCase()}
                        </Button>
                    {/each}
                </Popover.Content>
            </Popover.Root>
        </div>
    </div>
</div>
