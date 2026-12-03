<script lang="ts">
    import { Button } from '@/lib/components/ui/button';
    import { Switch } from '@/lib/components/ui/switch';
    import {
        Activity,
        ChevronDown,
        ChevronRight,
        CirclePause,
        CirclePlay,
        Link2,
        MessageCircle,
        ShieldCheck,
    } from '@lucide/svelte';

    import { t, getLanguage } from '../language';
    import type { ConnectionRecord } from '../../../types/capture';
    import type { ConnectionListFilters } from '../connection-list-filter';
    import type { ConnectionGroupField, ConnectionListSort } from '../connection-list-sort';
    import {
        connectionStateLabel,
        displayConnection,
        displayUrl,
        formatConnectionTime,
        targetTypeLabel,
    } from '../inspector-helpers';
    import ConnectionFilters from './ConnectionFilters.svelte';

    interface ConnectionSidebarProps {
        attempts: Map<string, ConnectionRecord[]>;
        parallel: Set<string>;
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
        onReconnect: (key: string) => void;
        onToggleAll: () => void;
        onToggleConnection: (value: ConnectionRecord) => void;
    }

    type Group = { key: string; label: string | null; values: ConnectionRecord[] };

    const connectionGroupLabel = (connection: ConnectionRecord, group: ConnectionGroupField): string => {
        if (group === 'type') return targetTypeLabel(connection.targetType);
        if (group === 'tab') {
            if (connection.targetType === 'shared_worker') return 'SharedWorker';
            return typeof connection.tabId === 'number' ? t('tabNumber', { id: connection.tabId }) : t('unassignedTab');
        }
        return displayConnection(connection);
    };

    const groupConnections = (
        connections: ConnectionRecord[],
        group: ConnectionGroupField,
        sort: ConnectionListSort,
    ): Group[] => {
        if (group === 'none') return [{ key: 'none', label: null, values: connections }];
        if (group === 'activity') {
            const buckets: Record<'liveConnections' | 'closedWithErrors' | 'closedHistory', ConnectionRecord[]> = {
                liveConnections: [],
                closedWithErrors: [],
                closedHistory: [],
            };
            for (const connection of connections) {
                const key =
                    connection.status !== 'closed'
                        ? 'liveConnections'
                        : connection.hadError
                          ? 'closedWithErrors'
                          : 'closedHistory';
                buckets[key].push(connection);
            }
            return (Object.keys(buckets) as (keyof typeof buckets)[])
                .filter((key) => buckets[key].length)
                .map((key) => ({ key, label: t(key), values: buckets[key] }));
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
                if (typeof leftTabId !== 'number' && typeof rightTabId !== 'number')
                    return getLanguage().collator.compare(leftLabel, rightLabel);
                if (typeof leftTabId !== 'number') return 1;
                if (typeof rightTabId !== 'number') return -1;
                return (leftTabId - rightTabId) * groupDirection;
            }
            return getLanguage().collator.compare(leftLabel, rightLabel) * groupDirection;
        });
        return orderedGroups.map(([label, values]) => ({ key: label, label, values }));
    };

    /** 展示整体监听状态、提示信息和可切换的连接列表。 */
    let {
        connections,
        attempts,
        parallel,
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
        onReconnect,
        onToggleAll,
        onToggleConnection,
    }: ConnectionSidebarProps = $props();
    const activeConnections = $derived(connections.filter(({ status }) => status !== 'closed'));
    const groups = $derived(groupConnections(filteredConnections, group, sort));
    let expanded = $state<Record<string, boolean>>({});
    const pageSize = 50;
    let limits = $state<Record<string, number>>({});
    function visibleRows(rows: ConnectionRecord[], limit: number) {
        if (rows.length <= limit) return rows;
        const visible = rows.slice(0, limit);
        const selected = rows.find((row) => row.key === selectedConnection);
        if (selected && !visible.includes(selected)) visible.push(selected);
        return visible;
    }
    const filtering = $derived(
        Boolean(
            filters.search.trim() || filters.statuses.length || filters.domains.length || filters.targetTypes.length,
        ),
    );
    const formatConnectionRange = (connection: ConnectionRecord): string => {
        const start = formatConnectionTime(connection.createdAt, t('unknown'));
        const end = connection.status === 'closed' ? formatConnectionTime(connection.closedAt, t('unknown')) : t('now');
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
            {#each groups as section (section.key)}
                {@const isExpanded =
                    group !== 'activity' ||
                    (expanded[section.key] ??
                        (section.key === 'liveConnections' ||
                            filtering ||
                            section.values.some((c) => c.key === selectedConnection)))}
                {#if group === 'activity'}
                    <Button
                        class="connection-group-header activity-group"
                        type="button"
                        aria-expanded={isExpanded}
                        onclick={() => (expanded[section.key] = !isExpanded)}
                    >
                        {#if isExpanded}<ChevronDown size={14} />{:else}<ChevronRight size={14} />{/if}
                        <span>{section.label}</span>
                        <span class="group-count">{section.values.length}</span>
                    </Button>
                {:else if section.label}
                    <div class="connection-group-header">
                        <span>{section.label}</span>
                        <span class="group-count">{section.values.length}</span>
                    </div>
                {/if}
                {#if isExpanded}
                    {@const limit = group === 'activity' ? (limits[section.key] ?? pageSize) : section.values.length}
                    {@const rows = visibleRows(section.values, limit)}
                    {#each rows as connection (connection.key)}
                        {@const retries = (attempts.get(connection.key)?.length ?? 1) - 1}
                        <div class="connection-row" role="listitem">
                            <Button
                                aria-pressed={selectedConnection === connection.key}
                                class={`connection-item${selectedConnection === connection.key ? ' is-selected' : ''}`}
                                onclick={() => onSelect(connection.key)}
                                type="button"
                            >
                                <span
                                    class={`connection-dot status-${connection.hadError ? 'error' : connection.status}`}
                                ></span>
                                <span class="connection-copy">
                                    <strong title={connection.url || connection.targetUrl}>
                                        {displayConnection(connection)}
                                    </strong>
                                    <small class="connection-owner-line" title={connection.targetUrl}>
                                        <span class={`connection-target-badge target-${connection.targetType}`}>
                                            {targetTypeLabel(connection.targetType)}
                                        </span>
                                        {#if connection.targetType !== 'shared_worker' && connection.tabId != null}
                                            <span class="connection-tab-id">
                                                {t('tabNumber', { id: connection.tabId })}
                                            </span>
                                        {/if}
                                        {#if parallel.has(connection.key)}
                                            <span
                                                class="parallel-id"
                                                title={t('requestId') + ' · ' + connection.requestId}
                                            >
                                                #{connection.requestId.slice(-8)}
                                            </span>
                                        {/if}
                                        <span class="connection-source">
                                            {connection.targetType === 'page' &&
                                            connection.targetTitle &&
                                            connection.targetTitle !== connection.targetUrl
                                                ? connection.targetTitle
                                                : displayUrl(connection.targetUrl, t('unknownContext'))}
                                        </span>
                                    </small>
                                    <small class="connection-status-line" title={formatConnectionRange(connection)}>
                                        <span class:error-text={connection.hadError}>
                                            {connectionStateLabel(connection)}{connection.hadError
                                                ? ' · ' + t('socketError')
                                                : ''}
                                        </span>
                                        <span>· {t('countMessages', { count: connection.frameCount ?? 0 })}</span>
                                        <time>
                                            {connection.createdAt
                                                ? formatConnectionTime(connection.createdAt, '').slice(-8)
                                                : ''}
                                        </time>
                                    </small>
                                </span>
                            </Button>
                            {#if retries > 0}<Button
                                    class="reconnect-jump"
                                    type="button"
                                    title={t('jumpReconnect', { count: retries })}
                                    aria-label={t('jumpReconnect', { count: retries })}
                                    onclick={() => onReconnect(connection.key)}
                                >
                                    <Link2 size={12} aria-hidden="true" />{retries}
                                </Button>{/if}
                            {#if connection.status !== 'closed'}<Switch
                                    class={`mini-switch${!connection.capturePaused ? ' is-on' : ''}`}
                                    onCheckedChange={() => onToggleConnection(connection)}
                                    checked={!connection.capturePaused}
                                    aria-label={(connection.capturePaused
                                        ? t('resumeRecording')
                                        : t('pauseRecording')) +
                                        ' · ' +
                                        displayConnection(connection)}
                                ></Switch>{/if}
                        </div>
                    {/each}
                    {#if rows.length < section.values.length}
                        <Button
                            type="button"
                            class="connection-more"
                            onclick={() => (limits[section.key] = limit + pageSize)}
                        >
                            {t('showMoreConnections', { count: section.values.length - rows.length })}
                        </Button>
                    {/if}
                {/if}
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
