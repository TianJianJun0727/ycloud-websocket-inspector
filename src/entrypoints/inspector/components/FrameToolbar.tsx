import { ArrowDown, ArrowUp, Download, FlaskConical, ListEnd, Search, Trash2 } from 'lucide-react';

import { type MessageKey, t } from '../../../i18n/index';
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
export const FrameToolbar = ({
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
}: FrameToolbarProps) => (
    <div className="frame-toolbar">
        <div className="frame-summary">
            <strong title={selectedConnectionData?.url || selectedConnectionData?.targetUrl}>
                {selectedConnectionData ? displayConnection(selectedConnectionData) : t('noConnection')}
            </strong>
            {selectedConnectionData &&
                (selectedConnectionData.targetType === 'page' || selectedConnectionData.targetType === 'worker') &&
                typeof selectedConnectionData.tabId === 'number' && (
                    <span
                        className={`connection-target-badge target-${selectedConnectionData.targetType} frame-tab-id`}
                    >
                        {selectedConnectionData.tabId}
                    </span>
                )}
            <span
                className={`frame-connection-status${disconnected || storageError || captureError ? ' is-error' : ''}`}
            >
                <span
                    aria-hidden="true"
                    className={`connection-dot status-${
                        disconnected
                            ? 'closed'
                            : storageError || captureError
                              ? 'error'
                              : (selectedConnectionData?.status ?? 'closed')
                    }`}
                />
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
        <div className="toolbar-controls">
            <div className="toolbar-query-group">
                <label className="search-field">
                    <Search size={15} />
                    <input
                        disabled={!selectedConnection}
                        onChange={(event) => onFilterChange('search', event.target.value)}
                        placeholder={t('searchMessages')}
                        value={activeFilter.search}
                    />
                </label>
                <div className="segmented-control">
                    {DIRECTIONS.map(({ value, label, icon: Icon }) => (
                        <button
                            className={activeFilter.direction === value ? 'is-active' : ''}
                            disabled={!selectedConnection}
                            key={value}
                            onClick={() => onFilterChange('direction', value)}
                            type="button"
                        >
                            {Icon && <Icon size={14} />}
                            {t(label)}
                        </button>
                    ))}
                </div>
            </div>
            <button
                aria-label={t('openSimulator')}
                className="icon-button compact"
                data-tooltip={t('simulateMessage')}
                disabled={disconnected || !selectedConnectionData || selectedConnectionData.status !== 'open'}
                onClick={onOpenSimulator}
                title={t('openSimulator')}
                type="button"
            >
                <FlaskConical size={15} />
            </button>
            <button
                aria-label={followLatest ? t('stopFollowingMessages') : t('followMessages')}
                aria-pressed={followLatest}
                className={`icon-button compact${followLatest ? ' is-active' : ''}`}
                data-tooltip={followLatest ? t('stopFollowing') : t('followLatest')}
                disabled={!selectedConnection}
                onClick={() => onFollowLatestChange(!followLatest)}
                title={followLatest ? t('stopFollowingMessages') : t('followMessages')}
                type="button"
            >
                <ListEnd size={15} />
            </button>
            <button
                aria-label={t('clearConnection')}
                className="icon-button compact"
                data-tooltip={t('deleteMessages')}
                disabled={!selectedConnection || selectedFrameCount === 0}
                onClick={onClear}
                title={t('clearConnection')}
                type="button"
            >
                <Trash2 size={15} />
            </button>
            <button
                aria-label={t('exportConnection')}
                className="icon-button compact"
                data-tooltip={t('exportMessages')}
                disabled={!selectedConnection || selectedFrameCount === 0}
                onClick={onExport}
                title={t('exportConnection')}
                type="button"
            >
                <Download size={15} />
            </button>
        </div>
    </div>
);
