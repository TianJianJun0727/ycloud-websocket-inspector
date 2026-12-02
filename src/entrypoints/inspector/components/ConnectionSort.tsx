import { ArrowDown, ArrowUp, ArrowUpDown, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { type MessageKey, t } from '../../../i18n/index';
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
    { value: 'none', label: 'noGrouping' },
    { value: 'type', label: 'byType' },
    { value: 'tab', label: 'byTab' },
    { value: 'name', label: 'byName' },
];

/** 将排序方向转换为统一的简短文案。 */
const directionLabel = ({ direction }: ConnectionListSort): string =>
    direction === 'asc' ? t('ascending') : t('descending');

/** 展示连接列表的排序字段和升降序选择。 */
export const ConnectionSort = ({ group, sort, onGroupChange, onChange }: ConnectionSortProps) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return;
        /** 点击排序区域外部时关闭弹层。 */
        const closeOutside = (event: PointerEvent): void => {
            if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
        };
        document.addEventListener('pointerdown', closeOutside);
        return () => document.removeEventListener('pointerdown', closeOutside);
    }, [open]);

    const activeLabel = FIELD_OPTIONS.find(({ value }) => value === sort.field)?.label || 'time';

    return (
        <div className="connection-sort-control" ref={rootRef}>
            <button
                aria-expanded={open}
                aria-label={t('sortConnections')}
                className="connection-sort-trigger"
                onClick={() => setOpen((value) => !value)}
                title={t('sortDescription', { field: t(activeLabel), direction: directionLabel(sort) })}
                type="button"
            >
                <ArrowUpDown size={14} />
            </button>
            {open && (
                <div className="connection-sort-popover">
                    <strong>{t('groupConnections')}</strong>
                    <div className="connection-sort-options">
                        {GROUP_OPTIONS.map(({ value, label }) => (
                            <button
                                className={group === value ? 'is-selected' : ''}
                                key={value}
                                onClick={() => onGroupChange(value)}
                                type="button"
                            >
                                <span>{t(label)}</span>
                                {group === value && <Check size={12} />}
                            </button>
                        ))}
                    </div>
                    <strong>{t('sortConnections')}</strong>
                    <div className="connection-sort-options">
                        {FIELD_OPTIONS.map(({ value, label }) => (
                            <button
                                className={sort.field === value ? 'is-selected' : ''}
                                key={value}
                                onClick={() => onChange({ ...sort, field: value })}
                                type="button"
                            >
                                <span>{t(label)}</span>
                                {sort.field === value && <Check size={12} />}
                            </button>
                        ))}
                    </div>
                    <button
                        className="connection-sort-direction"
                        onClick={() => onChange({ ...sort, direction: sort.direction === 'asc' ? 'desc' : 'asc' })}
                        type="button"
                    >
                        {sort.direction === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                        {directionLabel(sort)}
                    </button>
                </div>
            )}
        </div>
    );
};
