<script lang="ts">
    import { Button } from '@/lib/components/ui/button';
    import * as Popover from '@/lib/components/ui/popover';
    import { ArrowDown, ArrowUp, ArrowUpDown, Check } from '@lucide/svelte';

    import { type MessageKey, t } from '../language';
    import type { ConnectionGroupField, ConnectionListSort, ConnectionSortField } from '../connection-list-sort';

    interface ConnectionSortProps {
        group: ConnectionGroupField;
        sort: ConnectionListSort;
        onGroupChange: (group: ConnectionGroupField) => void;
        onChange: (sort: ConnectionListSort) => void;
    }

    const FIELD_OPTIONS: Array<{ value: ConnectionSortField; label: MessageKey }> = [
        { value: 'time', label: 'time' },
        { value: 'type', label: 'type' },
        { value: 'tab', label: 'tab' },
        { value: 'name', label: 'name' },
        { value: 'frameCount', label: 'messageCount' },
    ];

    const GROUP_OPTIONS: Array<{ value: ConnectionGroupField; label: MessageKey }> = [
        { value: 'activity', label: 'byActivity' },
        { value: 'none', label: 'noGrouping' },
        { value: 'type', label: 'byType' },
        { value: 'tab', label: 'byTab' },
        { value: 'name', label: 'byName' },
    ];

    /** 将排序方向转换为统一的简短文案。 */
    const directionLabel = ({ direction }: ConnectionListSort): string =>
        direction === 'asc' ? t('ascending') : t('descending');

    /** 展示连接列表的排序字段和升降序选择。 */
    let { group, sort, onGroupChange, onChange }: ConnectionSortProps = $props();
    let open = $state(false);
    const activeLabel = $derived(FIELD_OPTIONS.find(({ value }) => value === sort.field)?.label || 'time');
</script>

<div class="connection-sort-control">
    <Popover.Root bind:open>
        <Popover.Trigger
            aria-label={t('sortConnections')}
            class="connection-sort-trigger"
            title={t('sortDescription', { field: t(activeLabel), direction: directionLabel(sort) })}
            type="button"
        >
            <ArrowUpDown size={14} />
        </Popover.Trigger>
        <Popover.Content onOpenAutoFocus={(event) => event.preventDefault()} class="connection-sort-popover">
            <strong>{t('groupConnections')}</strong>
            <div class="connection-sort-options">
                {#each GROUP_OPTIONS as { value, label } (value)}<Button
                        class={group === value ? 'is-selected' : ''}
                        onclick={() => onGroupChange(value)}
                        type="button"
                    >
                        <span>{t(label)}</span>
                        {#if group === value}<Check size={12} />{/if}
                    </Button>{/each}
            </div>
            <strong>{t('sortConnections')}</strong>
            <div class="connection-sort-options">
                {#each FIELD_OPTIONS as { value, label } (value)}<Button
                        class={sort.field === value ? 'is-selected' : ''}
                        onclick={() => onChange({ ...sort, field: value })}
                        type="button"
                    >
                        <span>{t(label)}</span>
                        {#if sort.field === value}<Check size={12} />{/if}
                    </Button>{/each}
            </div>
            <Button
                class="connection-sort-direction"
                onclick={() => onChange({ ...sort, direction: sort.direction === 'asc' ? 'desc' : 'asc' })}
                type="button"
            >
                {#if sort.direction === 'asc'}<ArrowUp size={13} />{:else}<ArrowDown size={13} />{/if}
                {directionLabel(sort)}
            </Button>
        </Popover.Content>
    </Popover.Root>
</div>
