import { tableFeatures, useTable, type ColumnDef } from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { ArrowDown, ArrowUp, RadioTower } from 'lucide-react';
import { useEffect, useLayoutEffect, useImperativeHandle, useState, useRef, type RefObject } from 'react';

import { t } from '../../i18n/index';
import { formatByteSize } from '../../lib/frame-utils';
import type { FrameRecord } from '../../types/capture';
import { formatClock } from './inspector-helpers';

export interface FrameNavigation {
    focusFrame: (id: number) => void;
}

interface VirtualizedFrameTableProps {
    navigationRef: RefObject<FrameNavigation | null>;
    hasCapturedFrames: boolean;
    containerRef: RefObject<HTMLDivElement | null>;
    frames: FrameRecord[];
    followLatest: boolean;
    selectedConnection: string | null;
    selectedFrameId: number | null;
    sortOrder: 'asc' | 'desc';
    onSelect: (id: number, fromKeyboard?: boolean) => void;
    onSort: () => void;
}

const features = tableFeatures({});
const columns: Array<ColumnDef<typeof features, FrameRecord>> = [
    {
        id: 'time',
        accessorKey: 'receivedAt',
        header: () => t('time'),
        cell: (info) => formatClock(info.row.original.receivedAt),
    },
    { id: 'direction', accessorKey: 'direction', header: () => t('direction') },
    {
        id: 'size',
        accessorKey: 'payloadBytes',
        header: () => t('size'),
        cell: (info) => formatByteSize(info.row.original.payloadBytes),
    },
    {
        id: 'payload',
        accessorKey: 'payloadData',
        header: () => t('messagePreview'),
        cell: (info) => (
            <span className="payload-preview">
                {info.row.original.simulation && <span className="simulation-badge">{t('simulated')}</span>}
                <span>{info.row.original.payloadData || t('emptyMessage')}</span>
            </span>
        ),
    },
];

/** 使用 TanStack Table 生成行模型，并仅挂载当前可视区域的消息行。 */
export const VirtualizedFrameTable = ({
    containerRef,
    navigationRef,
    hasCapturedFrames,
    frames,
    followLatest,
    selectedConnection,
    selectedFrameId,
    sortOrder,
    onSelect,
    onSort,
}: VirtualizedFrameTableProps) => {
    const table = useTable({ key: 'websocket-frames', features, columns, data: frames });
    const rows = table.getRowModel().rows;
    const virtualizer = useVirtualizer({
        count: rows.length,
        getScrollElement: () => containerRef.current,
        estimateSize: () => 43,
        overscan: 12,
    });
    const virtualRows = virtualizer.getVirtualItems();
    const top = virtualRows[0]?.start || 0;
    const bottom = virtualRows.length ? virtualizer.getTotalSize() - virtualRows.at(-1)!.end : 0;
    const latestRowIndex = sortOrder === 'asc' ? rows.length - 1 : 0;
    const latestFrameId = rows[latestRowIndex]?.original.id;

    const [focusedId, setFocusedId] = useState<number | null>(null);
    const pendingFocus = useRef<number | null>(null);
    const focusIndex = (index: number) => {
        const row = rows[index];
        if (!row) {
            containerRef.current?.querySelector<HTMLButtonElement>('th button')?.focus();
            return;
        }
        const id = row.original.id;
        virtualizer.scrollToIndex(index, { align: 'auto' });
        setFocusedId(id);
        const element = containerRef.current?.querySelector<HTMLTableRowElement>(`tr[data-frame-id="${id}"]`);
        if (element) {
            pendingFocus.current = null;
            element.focus({ preventScroll: true });
        } else {
            pendingFocus.current = id;
        }
    };
    useImperativeHandle(navigationRef, () => ({
        focusFrame: (id) => focusIndex(rows.findIndex((row) => row.original.id === id)),
    }));
    useLayoutEffect(() => {
        if (pendingFocus.current === null) return;
        const element = containerRef.current?.querySelector<HTMLTableRowElement>(
            `tr[data-frame-id="${pendingFocus.current}"]`,
        );
        if (element) {
            pendingFocus.current = null;
            element.focus({ preventScroll: true });
        }
    });
    const visibleStart = (virtualizer.scrollOffset ?? 0) + 34;
    const firstVisible = virtualRows.find((item) => item.end > visibleStart) ?? virtualRows[0];
    const tabStop = virtualRows.some((item) => rows[item.index]?.original.id === focusedId)
        ? focusedId
        : firstVisible && rows[firstVisible.index]?.original.id;

    /** 新消息到达或重新开启跟随时，将虚拟列表定位到当前排序中的最新一端。 */
    useEffect(() => {
        if (
            !followLatest ||
            latestFrameId === undefined ||
            pendingFocus.current !== null ||
            containerRef.current?.querySelector('tbody :focus')
        )
            return;
        virtualizer.scrollToIndex(latestRowIndex, { align: sortOrder === 'asc' ? 'end' : 'start' });
    }, [followLatest, latestFrameId, latestRowIndex, selectedConnection, sortOrder, virtualizer]);

    return (
        <div className="table-scroll" ref={containerRef}>
            <table className="frame-table">
                <thead>
                    <tr>
                        {table.getHeaderGroups()[0]?.headers.map((header) => (
                            <th className={`column-${header.column.id}`} key={header.id}>
                                {header.column.id === 'time' ? (
                                    <button onClick={onSort} type="button">
                                        {t('time')} {sortOrder === 'asc' ? '↑' : '↓'}
                                    </button>
                                ) : (
                                    <table.FlexRender header={header} />
                                )}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {top > 0 && (
                        <tr aria-hidden="true">
                            <td colSpan={columns.length} style={{ height: top, padding: 0 }} />
                        </tr>
                    )}
                    {virtualRows.map((virtualRow) => {
                        const row = rows[virtualRow.index]!;
                        const received = row.original.direction === 'received';
                        return (
                            <tr
                                aria-selected={row.original.id === selectedFrameId}
                                key={row.original.id}
                                data-frame-id={row.original.id}
                                tabIndex={tabStop === row.original.id ? 0 : -1}
                                onFocus={() => setFocusedId(row.original.id)}
                                onKeyDown={(event) => {
                                    switch (event.key) {
                                        case 'ArrowUp':
                                            focusIndex(Math.max(0, virtualRow.index - 1));
                                            break;
                                        case 'ArrowDown':
                                            focusIndex(Math.min(rows.length - 1, virtualRow.index + 1));
                                            break;
                                        case 'Home':
                                            focusIndex(0);
                                            break;
                                        case 'End':
                                            focusIndex(rows.length - 1);
                                            break;
                                        case 'Enter':
                                            onSelect(row.original.id, true);
                                            break;
                                        default:
                                            return;
                                    }
                                    event.preventDefault();
                                }}
                                onClick={() => onSelect(row.original.id)}
                            >
                                {row.getAllCells().map((cell) => (
                                    <td
                                        className={`column-${cell.column.id}`}
                                        key={cell.id}
                                        title={cell.column.id === 'payload' ? row.original.payloadData : undefined}
                                    >
                                        {cell.column.id === 'direction' ? (
                                            <span className={`direction-${row.original.direction}`}>
                                                {received ? <ArrowDown size={16} /> : <ArrowUp size={16} />}
                                                {received ? t('received') : t('sent')}
                                            </span>
                                        ) : (
                                            <table.FlexRender cell={cell} />
                                        )}
                                    </td>
                                ))}
                            </tr>
                        );
                    })}
                    {bottom > 0 && (
                        <tr aria-hidden="true">
                            <td colSpan={columns.length} style={{ height: bottom, padding: 0 }} />
                        </tr>
                    )}
                </tbody>
            </table>
            {!frames.length && (
                <div className="table-empty">
                    <span>
                        <RadioTower size={20} />
                    </span>
                    <strong>
                        {!selectedConnection ? t('selectConnection') : t(hasCapturedFrames ? 'noMatches' : 'waiting')}
                    </strong>
                    {!selectedConnection && <p>{t('selectFromList')}</p>}
                </div>
            )}
        </div>
    );
};
