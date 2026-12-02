<script lang="ts">
    import { ArrowDown, ArrowUp, RadioTower } from '@lucide/svelte';
    import { tick, untrack } from 'svelte';
    import { Button } from '@/lib/components/ui/button';
    import * as Table from '@/lib/components/ui/table';
    import { formatByteSize } from '../../lib/frame-utils';
    import type { FrameRecord } from '../../types/capture';
    import { formatClock } from './inspector-helpers';
    import { t } from './language';

    interface Props {
        hasCapturedFrames: boolean;
        frames: FrameRecord[];
        followLatest: boolean;
        selectedConnection: string | null;
        selectedFrameId: number | null;
        sortOrder: 'asc' | 'desc';
        onSelect: (id: number, fromKeyboard?: boolean) => void;
        onSort: () => void;
    }

    let {
        hasCapturedFrames,
        frames,
        followLatest,
        selectedConnection,
        selectedFrameId,
        sortOrder,
        onSelect,
        onSort,
    }: Props = $props();
    // Rows have a fixed, single-line height in index.css. Mount a small buffer above and below the viewport.
    const rowHeight = 43;
    const headerHeight = 34;
    const overscan = 12;
    let scroller: HTMLDivElement;
    let height = $state(0);
    let offset = $state(0);
    let focusedId = $state<number | null>(null);
    const firstVisible = $derived(Math.min(Math.floor(offset / rowHeight), Math.max(0, frames.length - 1)));
    const start = $derived(Math.max(0, firstVisible - overscan));
    const end = $derived(Math.min(frames.length, firstVisible + Math.ceil(height / rowHeight) + overscan));
    const visible = $derived(frames.slice(start, end));
    const tabStop = $derived(visible.some((row) => row.id === focusedId) ? focusedId : frames[firstVisible]?.id);
    const latest = $derived((sortOrder === 'asc' ? frames.at(-1) : frames[0])?.id);

    $effect(() => {
        if (latest === undefined || !followLatest) return;
        const ascending = sortOrder === 'asc';
        untrack(() => {
            if (scroller && !scroller.querySelector('tbody :focus'))
                scroller.scrollTop = ascending ? scroller.scrollHeight : 0;
        });
    });

    async function focusIndex(index: number) {
        const frame = frames[index];
        if (!frame) {
            scroller.querySelector<HTMLButtonElement>('th button')?.focus();
            return;
        }
        const top = index * rowHeight;
        if (top < scroller.scrollTop) scroller.scrollTop = top;
        else if (top + rowHeight + headerHeight > scroller.scrollTop + height)
            scroller.scrollTop = top + rowHeight + headerHeight - height;
        offset = scroller.scrollTop;
        focusedId = frame.id;
        await tick();
        scroller
            ?.querySelector<HTMLTableRowElement>('tr[data-frame-id="' + frame.id + '"]')
            ?.focus({ preventScroll: true });
    }
    export function focusFrame(id: number) {
        void focusIndex(frames.findIndex((frame) => frame.id === id));
    }
    function navigate(event: KeyboardEvent, index: number) {
        switch (event.key) {
            case 'ArrowUp':
                void focusIndex(Math.max(0, index - 1));
                break;
            case 'ArrowDown':
                void focusIndex(Math.min(frames.length - 1, index + 1));
                break;
            case 'Home':
                void focusIndex(0);
                break;
            case 'End':
                void focusIndex(frames.length - 1);
                break;
            case 'Enter':
                onSelect(frames[index]!.id, true);
                break;
            default:
                return;
        }
        event.preventDefault();
    }
</script>

<div
    class="table-scroll"
    bind:this={scroller}
    bind:clientHeight={height}
    onscroll={() => (offset = scroller.scrollTop)}
>
    <Table.Root class="frame-table">
        <Table.Header>
            <Table.Row>
                <Table.Head class="column-time">
                    <Button onclick={onSort} type="button">{t('time')} {sortOrder === 'asc' ? '↑' : '↓'}</Button>
                </Table.Head>
                <Table.Head class="column-direction">{t('direction')}</Table.Head>
                <Table.Head class="column-size">{t('size')}</Table.Head>
                <Table.Head class="column-payload">{t('messagePreview')}</Table.Head>
            </Table.Row>
        </Table.Header>
        <Table.Body>
            {#if start}<Table.Row aria-hidden="true">
                    <Table.Cell colspan={4} style={'height:' + start * rowHeight + 'px;padding:0;border:0'} />
                </Table.Row>{/if}
            {#each visible as frame, i (frame.id)}
                <Table.Row
                    aria-selected={frame.id === selectedFrameId}
                    data-frame-id={frame.id}
                    tabindex={frame.id === tabStop ? 0 : -1}
                    onfocus={() => (focusedId = frame.id)}
                    onkeydown={(event) => navigate(event, start + i)}
                    onclick={() => onSelect(frame.id)}
                >
                    <Table.Cell class="column-time">{formatClock(frame.receivedAt)}</Table.Cell>
                    <Table.Cell class="column-direction">
                        <span class={'direction-' + frame.direction}>
                            {#if frame.direction === 'received'}<ArrowDown size={16} />{t('received')}{:else}<ArrowUp
                                    size={16}
                                />{t('sent')}{/if}
                        </span>
                    </Table.Cell>
                    <Table.Cell class="column-size">{formatByteSize(frame.payloadBytes)}</Table.Cell>
                    <Table.Cell class="column-payload" title={frame.payloadData}>
                        <span class="payload-preview">
                            {#if frame.simulation}<span class="simulation-badge">{t('simulated')}</span>{/if}
                            <span>{frame.payloadData || t('emptyMessage')}</span>
                        </span>
                    </Table.Cell>
                </Table.Row>
            {/each}
            {#if end < frames.length}<Table.Row aria-hidden="true">
                    <Table.Cell
                        colspan={4}
                        style={'height:' + (frames.length - end) * rowHeight + 'px;padding:0;border:0'}
                    />
                </Table.Row>{/if}
        </Table.Body>
    </Table.Root>
    {#if !frames.length}<div class="table-empty">
            <span><RadioTower size={20} /></span>
            <strong>
                {!selectedConnection ? t('selectConnection') : t(hasCapturedFrames ? 'noMatches' : 'waiting')}
            </strong>
            {#if !selectedConnection}<p>{t('selectFromList')}</p>{/if}
        </div>{/if}
</div>
