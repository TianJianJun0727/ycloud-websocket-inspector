<script lang="ts">
    import { Label } from '@/lib/components/ui/label';
    import { Input } from '@/lib/components/ui/input';
    import { Button } from '@/lib/components/ui/button';
    import { ArrowDown, ArrowUp, Download, FlaskConical, ListEnd, Search, Trash2 } from '@lucide/svelte';

    import { type MessageKey, t } from '../language';
    import type { CaptureDiagnostic, ConnectionFilter, ConnectionRecord } from '../../../types/capture';
    import { displayConnection } from '../inspector-helpers';

    interface FrameToolbarProps {
        activeFilter: ConnectionFilter;
        captureError?: CaptureDiagnostic;
        disconnected: boolean;
        followLatest: boolean;
        selectedConnection: string | null;
        selectedConnectionData?: ConnectionRecord;
        selectedFrameCount: number;
        storageError?: CaptureDiagnostic;
        onClear: () => void;
        onExport: () => void;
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
        selectedConnection,
        selectedConnectionData,
        selectedFrameCount,
        storageError,
        onClear,
        onExport,
        onFilterChange,
        onFollowLatestChange,
        onOpenSimulator,
    }: FrameToolbarProps = $props();
</script>

<div class="frame-toolbar">
    <div class="frame-summary">
        <strong title={selectedConnectionData?.url || selectedConnectionData?.targetUrl}>
            {selectedConnectionData ? displayConnection(selectedConnectionData) : t('noConnection')}
        </strong>
        {#if selectedConnectionData && (selectedConnectionData.targetType === 'page' || selectedConnectionData.targetType === 'worker') && typeof selectedConnectionData.tabId === 'number'}<span
                class={`connection-target-badge target-${selectedConnectionData.targetType} frame-tab-id`}
            >
                {selectedConnectionData.tabId}
            </span>{/if}
        <span class={`frame-connection-status${disconnected || storageError || captureError ? ' is-error' : ''}`}>
            <span
                aria-hidden="true"
                class={`connection-dot status-${
                    disconnected
                        ? 'closed'
                        : storageError || captureError
                          ? 'error'
                          : (selectedConnectionData?.status ?? 'closed')
                }`}
            ></span>
            {disconnected
                ? t('backgroundDisconnected')
                : storageError
                  ? t('storageError')
                  : captureError
                    ? t('captureError')
                    : selectedConnectionData?.status === 'connecting'
                      ? t('connecting')
                      : selectedConnectionData?.status === 'closed'
                        ? t('closed')
                        : selectedConnectionData
                          ? t('recording')
                          : t('disconnected')}
        </span>
    </div>
    <div class="toolbar-controls">
        <div class="toolbar-query-group">
            <Label class="search-field">
                <Search size={15} />
                <Input
                    disabled={!selectedConnection}
                    oninput={(event) => onFilterChange('search', event.currentTarget.value)}
                    placeholder={t('searchMessages')}
                    value={activeFilter.search}
                />
            </Label>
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
            </div>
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
        <Button
            aria-label={t('exportConnection')}
            class="icon-button compact"
            data-tooltip={t('exportMessages')}
            disabled={!selectedConnection || selectedFrameCount === 0}
            onclick={onExport}
            title={t('exportConnection')}
            type="button"
        >
            <Download size={15} />
        </Button>
    </div>
</div>
