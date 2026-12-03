<script lang="ts">
    import { ArrowDown, ArrowUp, Link2, Link2Off, RadioTower } from '@lucide/svelte';
    import { tick, untrack } from 'svelte';
    import { Button } from '@/lib/components/ui/button';
    import * as Table from '@/lib/components/ui/table';
    import { formatByteSize } from '../../lib/frame-utils';
    import type { LifecycleRow } from './connection-history';
    import type { FrameRecord } from '../../types/capture';
    import { formatClock } from './inspector-helpers';
    import { readingIndex, type ReadingPosition } from './timeline-reading';
    import { getLanguage, t } from './language';

    interface Props {
        hasCapturedFrames: boolean;
        frames: (FrameRecord | LifecycleRow)[];
        reading: ReadingPosition | null;
        locatedEvent: string | null;
        onResume: () => void;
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
        reading = $bindable(null),
        locatedEvent,
        onResume,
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
    const tabStop = $derived(
        visible.some((row) => row.id === focusedId)
            ? focusedId
            : (
                  visible.slice(firstVisible - start).find((row) => typeof row.id === 'number') ??
                  visible.find((row) => typeof row.id === 'number')
              )?.id,
    );
    const maxFrameId = $derived(
        frames.reduce((max, row) => (typeof row.id === 'number' ? Math.max(max, row.id) : max), 0),
    );
    const watermark = $derived(reading?.watermark);
    const unread = $derived(
        watermark === undefined
            ? 0
            : frames.reduce((count, row) => count + Number(typeof row.id === 'number' && row.id > watermark), 0),
    );
    const unit = $derived(
        new Intl.NumberFormat(getLanguage().locale, { style: 'unit', unit: 'second', maximumFractionDigits: 3 }),
    );
    function lifecycleText(row: LifecycleRow) {
        if (row.kind === 'disconnectEvent')
            return t('disconnectEvent') + (row.hadError ? ' · ' + t('socketError') : '');
        return row.gapMs === undefined
            ? t('reconnectAttempt', { count: row.attempt })
            : t('reconnectAfter', { count: row.attempt, delay: unit.format(row.gapMs / 1000) });
    }
    let programmedTop: number | undefined;
    function moveTo(top: number) {
        scroller.scrollTop = top;
        programmedTop = scroller.scrollTop;
        offset = scroller.scrollTop;
    }
    export function holdPosition() {
        if (!scroller || !frames.length) return;
        const top = scroller.scrollTop;
        const index = Math.min(Math.floor(top / rowHeight), frames.length - 1);
        reading = {
            anchor: frames[index]!.id,
            time: frames[index]!.receivedAt,
            index,
            length: frames.length,
            inset: top - index * rowHeight,
            watermark: reading?.watermark ?? maxFrameId,
        };
    }
    export function scrollToLatest() {
        if (scroller) moveTo(sortOrder === 'asc' ? scroller.scrollHeight : 0);
    }
    function onScroll() {
        offset = scroller.scrollTop;
        if (programmedTop === offset) return;
        programmedTop = undefined;
        const atLatest = sortOrder === 'asc' ? scroller.scrollHeight - height - offset <= 2 : offset <= 2;
        if (atLatest && followLatest) reading = null;
        else holdPosition();
    }
    // Restore the same row when new frames are prepended or older frames leave the buffer.
    $effect(() => {
        const rows = frames,
            position = reading,
            follow = followLatest,
            order = sortOrder,
            viewport = height;
        if (!viewport || !scroller) return;
        untrack(() => {
            if (position) {
                const index = readingIndex(rows, position, order);
                if (index < 0) reading = null;
                else {
                    moveTo(index * rowHeight + position.inset);
                    if (rows[index]!.id !== position.anchor) holdPosition();
                }
            } else if (follow && !scroller.querySelector('tbody :focus'))
                moveTo(order === 'asc' ? scroller.scrollHeight : 0);
        });
    });
    export async function revealRow(id: number | string) {
        const index = frames.findIndex((row) => row.id === id);
        if (index < 0 || !scroller) return;
        moveTo(Math.max(0, index * rowHeight - Math.floor(height / 2 / rowHeight) * rowHeight));
        holdPosition();
        await tick();
        if (typeof id === 'number') {
            focusedId = id;
            scroller?.querySelector<HTMLElement>('tr[data-frame-id="' + id + '"]')?.focus({ preventScroll: true });
        } else scroller?.querySelector<HTMLElement>('tr[data-located]')?.focus({ preventScroll: true });
    }
    async function focusIndex(index: number, step = 1) {
        while (frames[index] && typeof frames[index]!.id !== 'number') index += step;
        const frame = frames[index];
        if (!frame || typeof frame.id !== 'number') {
            if (document.activeElement?.hasAttribute('data-frame-id')) return;
            scroller.querySelector<HTMLButtonElement>('th button')?.focus();
            return;
        }
        const top = index * rowHeight;
        if (top < scroller.scrollTop) scroller.scrollTop = top;
        else if (top + rowHeight + headerHeight > scroller.scrollTop + height)
            scroller.scrollTop = top + rowHeight + headerHeight - height;
        holdPosition();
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
                void focusIndex(Math.max(0, index - 1), -1);
                break;
            case 'ArrowDown':
                void focusIndex(Math.min(frames.length - 1, index + 1));
                break;
            case 'Home':
                void focusIndex(0);
                break;
            case 'End':
                void focusIndex(frames.length - 1, -1);
                break;
            case 'Enter':
                if (typeof frames[index]?.id === 'number') onSelect(frames[index].id, true);
                break;
            default:
                return;
        }
        event.preventDefault();
    }
</script>

{#snippet clock(timestamp: number)}
    {@const full = formatClock(timestamp)}
    <time title={full}>
        <span class="clock-date">{full.slice(0, 11)}</span>
        {full.slice(11)}
    </time>
{/snippet}

<div class="table-scroll" bind:this={scroller} bind:clientHeight={height} onscroll={onScroll}>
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
                {#if 'kind' in frame}
                    <Table.Row
                        class="lifecycle-row"
                        data-lifecycle={frame.kind}
                        data-located={frame.id === locatedEvent ? true : undefined}
                        tabindex={-1}
                    >
                        <Table.Cell class="column-time">{@render clock(frame.receivedAt)}</Table.Cell>
                        <Table.Cell class="column-direction">
                            <span class="lifecycle-label">
                                {#if frame.kind === 'disconnectEvent'}<Link2Off
                                        size={15}
                                        aria-hidden="true"
                                    />{:else}<Link2 size={15} aria-hidden="true" />{/if}
                                {t('systemEvents')}
                            </span>
                        </Table.Cell>
                        <Table.Cell class="column-size" aria-hidden="true">—</Table.Cell>
                        <Table.Cell class="column-payload" title={lifecycleText(frame)}>
                            {lifecycleText(frame)}
                        </Table.Cell>
                    </Table.Row>
                {:else}
                    <Table.Row
                        aria-selected={frame.id === selectedFrameId}
                        data-frame-id={frame.id}
                        tabindex={frame.id === tabStop ? 0 : -1}
                        onfocus={() => (focusedId = frame.id)}
                        onkeydown={(event) => navigate(event, start + i)}
                        onclick={() => onSelect(frame.id)}
                    >
                        <Table.Cell class="column-time">{@render clock(frame.receivedAt)}</Table.Cell>
                        <Table.Cell class="column-direction">
                            <span class={'direction-' + frame.direction}>
                                {#if frame.direction === 'received'}<ArrowDown size={16} />{t(
                                        'received',
                                    )}{:else}<ArrowUp size={16} />{t('sent')}{/if}
                            </span>
                        </Table.Cell>
                        <Table.Cell class="column-size">{formatByteSize(frame.payloadBytes)}</Table.Cell>
                        <Table.Cell class="column-payload" title={frame.payloadData}>
                            <span class="payload-preview">
                                {#if frame.simulation}<span class="simulation-badge">{t('simulated')}</span>{/if}
                                <span>{frame.payloadData || t('emptyMessage')}</span>
                            </span>
                        </Table.Cell>
                    </Table.Row>{/if}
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

{#if unread > 0}<Button type="button" class="unread-jump" onclick={onResume}>
        {t('newMessages', { count: unread })}
        {#if sortOrder === 'asc'}<ArrowDown size={14} />{:else}<ArrowUp size={14} />{/if}
    </Button>{/if}
