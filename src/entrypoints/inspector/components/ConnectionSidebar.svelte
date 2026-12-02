<script lang="ts">
    import { Button } from '@/lib/components/ui/button';
    import { Switch } from '@/lib/components/ui/switch';
    import { Activity, CirclePause, CirclePlay, MessageCircle, ShieldCheck } from '@lucide/svelte';

    import { t, getLanguage } from '../language';
    import type { ConnectionRecord } from '../../../types/capture';
    import type { ConnectionListFilters } from '../connection-list-filter';
    import type { ConnectionGroupField, ConnectionListSort } from '../connection-list-sort';
    import {
        connectionStateLabel,
        displayConnection,
        displayDomain,
        displayUrl,
        formatConnectionTime,
        targetTypeLabel,
    } from '../inspector-helpers';
    import ConnectionFilters from './ConnectionFilters.svelte';

    interface ConnectionSidebarProps {
        connections: ConnectionRecord[];
        domains: string[];
        filteredConnections: ConnectionRecord[];
        filters: ConnectionListFilters;
        group: ConnectionGroupField;
        sort: ConnectionListSort;
        paused: boolean;
        selectedConnection: string | null;
        totalFrames: number;
        onFiltersChange: (filters: ConnectionListFilters) => void;
        onGroupChange: (group: ConnectionGroupField) => void;
        onSortChange: (sort: ConnectionListSort) => void;
        onSelect: (key: string) => void;
        onToggleAll: () => void;
        onToggleConnection: (value: ConnectionRecord) => void;
    }

    /** 根据当前排序字段生成连接列表分组标题。 */
    const connectionGroupLabel = (connection: ConnectionRecord, group: ConnectionGroupField): string | null => {
        if (group === 'type') return targetTypeLabel(connection.targetType);
        if (group === 'tab') {
            return typeof connection.tabId === 'number' ? t('tabNumber', { id: connection.tabId }) : 'SharedWorker';
        }
        if (group === 'name') return displayConnection(connection);
        return null;
    };

    interface GroupedConnectionRow {
        connection: ConnectionRecord;
        groupLabel: string | null;
        showGroupHeader: boolean;
    }

    /** 聚合相同分组的连接，并保留每组内部已有的排序顺序。 */
    const groupConnectionRows = (
        connections: ConnectionRecord[],
        group: ConnectionGroupField,
        sort: ConnectionListSort,
    ): GroupedConnectionRow[] => {
        if (group === 'none') {
            return connections.map((connection) => ({ connection, groupLabel: null, showGroupHeader: false }));
        }
        const groups = new Map<string, ConnectionRecord[]>();
        for (const connection of connections) {
            const label = connectionGroupLabel(connection, group) || t('other');
            const values = groups.get(label) || [];
            values.push(connection);
            groups.set(label, values);
        }
        const groupDirection = sort.field === group && sort.direction === 'desc' ? -1 : 1;
        const orderedGroups = [...groups].sort(([leftLabel, leftValues], [rightLabel, rightValues]) => {
            if (group === 'type') {
                const typeOrder: Record<ConnectionRecord['targetType'], number> = {
                    page: 0,
                    worker: 1,
                    shared_worker: 2,
                };
                return (typeOrder[leftValues[0]!.targetType] - typeOrder[rightValues[0]!.targetType]) * groupDirection;
            }
            if (group === 'tab') {
                const leftTabId = leftValues[0]!.tabId;
                const rightTabId = rightValues[0]!.tabId;
                if (typeof leftTabId !== 'number') return 1;
                if (typeof rightTabId !== 'number') return -1;
                return (leftTabId - rightTabId) * groupDirection;
            }
            return getLanguage().collator.compare(leftLabel, rightLabel) * groupDirection;
        });
        return orderedGroups.flatMap(([groupLabel, values]) =>
            values.map((connection, index) => ({
                connection,
                groupLabel,
                showGroupHeader: index === 0,
            })),
        );
    };

    /** 展示整体监听状态、提示信息和可切换的连接列表。 */
    let {
        connections,
        domains,
        filteredConnections,
        filters,
        group,
        sort,
        paused,
        selectedConnection,
        totalFrames,
        onFiltersChange,
        onGroupChange,
        onSortChange,
        onSelect,
        onToggleAll,
        onToggleConnection,
    }: ConnectionSidebarProps = $props();
    const activeConnections = $derived(connections.filter(({ status }) => status !== 'closed'));
    const formatConnectionRange = (connection: ConnectionRecord): string => {
        const start = formatConnectionTime(connection.createdAt, t('unknown'));
        const end = connection.closedAt ? formatConnectionTime(connection.closedAt, t('unknown')) : t('now');
        return `${start} — ${end}`;
    };
</script>

<aside class="connection-sidebar">
    <section class="overview-section">
        <h2>{t('overview')}</h2>
        <div class="side-card overview-card">
            <div class="overview-metrics">
                <div class="overview-metric">
                    <Activity size={18} />
                    <strong>{connections.length}</strong>
                    <span>{t('totalConnections')}</span>
                </div>
                <div class="overview-metric">
                    <MessageCircle size={18} />
                    <strong>{totalFrames}</strong>
                    <span>{t('totalMessages')}</span>
                </div>
            </div>
        </div>
    </section>
    <section class="connection-list-section">
        <div class="connection-list-heading">
            <span>
                {t('connections')}{' '}
                <small>
                    {filteredConnections.length === connections.length
                        ? connections.length
                        : `${filteredConnections.length} / ${connections.length}`}
                </small>
            </span>
            <Button
                class="bare-button"
                disabled={!activeConnections.length}
                onclick={onToggleAll}
                title={paused ? t('resumeAll') : t('pauseAll')}
                type="button"
            >
                {#if paused}<CirclePlay size={17} />{:else}<CirclePause size={17} />{/if}
            </Button>
        </div>
        <ConnectionFilters
            {domains}
            {filters}
            {group}
            {sort}
            onChange={onFiltersChange}
            {onGroupChange}
            {onSortChange}
        />
        <div class="connection-list" role="list" aria-label={t('webSocketConnections')}>
            {#each groupConnectionRows(filteredConnections, group, sort) as { connection, groupLabel, showGroupHeader } (connection.key)}
                {#if groupLabel && showGroupHeader}<div class="connection-group-header">
                        <span>{groupLabel}</span>
                    </div>{/if}
                <div class="connection-row" role="listitem">
                    <Button
                        aria-pressed={selectedConnection === connection.key}
                        class={`connection-item${selectedConnection === connection.key ? ' is-selected' : ''}`}
                        onclick={() => onSelect(connection.key)}
                        type="button"
                    >
                        <span class={`connection-dot status-${connection.status}`}></span>
                        <span class="connection-copy">
                            <strong title={connection.url || connection.targetUrl}>
                                {displayConnection(connection)}
                            </strong>
                            <small class="connection-owner-line" title={connection.targetUrl}>
                                <span class="connection-domain">
                                    {connection.targetType === 'page' || connection.targetType === 'worker'
                                        ? displayDomain(connection.targetUrl)
                                        : displayUrl(connection.targetUrl, t('unknownContext'))}
                                </span>
                                <span class="connection-owner-badges">
                                    <span class={`connection-target-badge target-${connection.targetType}`}>
                                        {targetTypeLabel(connection.targetType)}
                                    </span>
                                    {#if (connection.targetType === 'page' || connection.targetType === 'worker') && typeof connection.tabId === 'number'}<span
                                            class={`connection-target-badge target-${connection.targetType} connection-tab-id`}
                                        >
                                            {connection.tabId}
                                        </span>{/if}
                                </span>
                            </small>
                            <small class="connection-status-line">
                                {t('countMessages', { count: connection.frameCount ?? 0 })} ·{' '}
                                {connectionStateLabel(connection)}
                            </small>
                            <small class="connection-time">
                                {formatConnectionRange(connection)}
                            </small>
                        </span>
                    </Button>
                    {#if connection.status !== 'closed'}<Switch
                            class={`mini-switch${!connection.capturePaused ? ' is-on' : ''}`}
                            onCheckedChange={() => onToggleConnection(connection)}
                            checked={!connection.capturePaused}
                            aria-label={(connection.capturePaused ? t('resumeRecording') : t('pauseRecording')) +
                                ' · ' +
                                displayConnection(connection)}
                        ></Switch>{/if}
                </div>
            {/each}
            {#if !connections.length}<p class="empty-copy">{t('discovering')}</p>{/if}
            {#if Boolean(connections.length) && !filteredConnections.length}<p class="empty-copy">
                    {t('noConnections')}
                </p>{/if}
        </div>
    </section>
    <section class="side-card notice-card">
        <div class="notice-icon" aria-hidden="true">
            <ShieldCheck size={17} />
        </div>
        <div class="notice-copy">
            <p>{t('pauseHint')}</p>
        </div>
    </section>
</aside>
