<script lang="ts">
    import { Label } from '@/lib/components/ui/label';
    import { Input } from '@/lib/components/ui/input';
    import { Button } from '@/lib/components/ui/button';
    import * as Popover from '@/lib/components/ui/popover';
    import { Check, Filter, RotateCcw, Search } from '@lucide/svelte';

    import { type MessageKey, t } from '../language';
    import type { WebSocketTargetType } from '../../../types/capture';
    import type { ConnectionListFilters, ConnectionListStatus } from '../connection-list-filter';
    import type { ConnectionGroupField, ConnectionListSort } from '../connection-list-sort';
    import ConnectionSort from './ConnectionSort.svelte';

    interface ConnectionFiltersProps {
        domains: string[];
        filters: ConnectionListFilters;
        group: ConnectionGroupField;
        sort: ConnectionListSort;
        onChange: (filters: ConnectionListFilters) => void;
        onGroupChange: (group: ConnectionGroupField) => void;
        onSortChange: (sort: ConnectionListSort) => void;
    }

    const TYPE_OPTIONS: Array<{ value: WebSocketTargetType; label: MessageKey }> = [
        { value: 'page', label: 'page' },
        { value: 'worker', label: 'webWorker' },
        { value: 'shared_worker', label: 'sharedWorker' },
    ];

    const STATUS_OPTIONS: Array<{ value: ConnectionListStatus; label: MessageKey }> = [
        { value: 'recording', label: 'recording' },
        { value: 'connecting', label: 'connecting' },
        { value: 'paused', label: 'paused' },
        { value: 'closed', label: 'closed' },
    ];

    /** 在数组筛选项中切换指定值。 */
    const toggleValue = <Value extends string>(values: Value[], value: Value): Value[] =>
        values.includes(value) ? values.filter((item) => item !== value) : [...values, value];

    /** 展示连接搜索入口和紧凑的组合筛选弹层。 */
    let { domains, filters, group, sort, onChange, onGroupChange, onSortChange }: ConnectionFiltersProps = $props();
    let open = $state(false);
    const activeDimensionCount = $derived(
        Number(Boolean(filters.targetTypes.length)) +
            Number(Boolean(filters.statuses.length)) +
            Number(Boolean(filters.domains.length)),
    );
    const resetFilters = (): void => {
        onChange({ ...filters, targetTypes: [], statuses: [], domains: [] });
    };
    const updateSearch = (search: string): void => {
        onChange({ search, targetTypes: [], statuses: [], domains: [] });
    };
</script>

<div class="connection-filter-bar">
    <Label class="connection-search-field">
        <Search size={14} />
        <Input
            aria-label={t('searchConnections')}
            onfocus={() => (open = false)}
            oninput={(event) => updateSearch(event.currentTarget.value)}
            placeholder={t('searchUrl')}
            value={filters.search}
        />
    </Label>
    <ConnectionSort {group} {sort} onChange={onSortChange} {onGroupChange} />
    <Popover.Root bind:open>
        <Popover.Trigger
            aria-label={t('filterConnections')}
            class={`connection-filter-trigger${activeDimensionCount ? ' is-active' : ''}`}
            type="button"
        >
            <Filter size={14} />
            {#if activeDimensionCount > 0}<span>{activeDimensionCount}</span>{/if}
        </Popover.Trigger>
        <Popover.Content onOpenAutoFocus={(event) => event.preventDefault()} class="connection-filter-popover">
            <div class="connection-filter-header">
                <strong>{t('filterConnections')}</strong>
                <Button disabled={!activeDimensionCount} onclick={resetFilters} type="button">
                    <RotateCcw size={12} />
                    {t('reset')}
                </Button>
            </div>
            <fieldset>
                <legend>{t('context')}</legend>
                <div class="connection-filter-options">
                    {#each TYPE_OPTIONS as { value, label } (value)}{@const selected =
                            filters.targetTypes.includes(value)}<Button
                            class={selected ? 'is-selected' : ''}
                            onclick={() =>
                                onChange({
                                    ...filters,
                                    targetTypes: toggleValue(filters.targetTypes, value),
                                })}
                            type="button"
                        >
                            {#if selected}<Check size={11} />{/if}
                            {t(label)}
                        </Button>{/each}
                </div>
            </fieldset>
            <fieldset>
                <legend>{t('connectionStatus')}</legend>
                <div class="connection-filter-options">
                    {#each STATUS_OPTIONS as { value, label } (value)}{@const selected =
                            filters.statuses.includes(value)}<Button
                            class={selected ? 'is-selected' : ''}
                            onclick={() => onChange({ ...filters, statuses: toggleValue(filters.statuses, value) })}
                            type="button"
                        >
                            {#if selected}<Check size={11} />{/if}
                            {t(label)}
                        </Button>{/each}
                </div>
            </fieldset>
            <fieldset>
                <legend>{t('webSocketDomain')}</legend>
                <div class="connection-domain-options">
                    {#each domains as domain (domain)}{@const selected = filters.domains.includes(domain)}<Button
                            class={selected ? 'is-selected' : ''}
                            onclick={() => onChange({ ...filters, domains: toggleValue(filters.domains, domain) })}
                            title={domain === '未知域名' ? t('unknownDomain') : domain}
                            type="button"
                        >
                            <span>{domain === '未知域名' ? t('unknownDomain') : domain}</span>
                            {#if selected}<Check size={12} />{/if}
                        </Button>{/each}
                </div>
            </fieldset>
        </Popover.Content>
    </Popover.Root>
</div>
