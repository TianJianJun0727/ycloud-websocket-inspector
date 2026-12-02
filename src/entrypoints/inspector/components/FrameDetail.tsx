import { Copy, X } from 'lucide-react';
import { useState, type RefObject } from 'react';

import { t } from '../../../i18n/index';
import { formatByteSize } from '../../../lib/frame-utils';
import type { ConnectionRecord, FrameRecord } from '../../../types/capture';
import { displayConnection, displayUrl, formatClock, targetTypeLabel } from '../inspector-helpers';

interface FrameDetailProps {
    closeButtonRef: RefObject<HTMLButtonElement | null>;
    copied: boolean;
    connection?: ConnectionRecord;
    formattedPayload: string;
    frame: FrameRecord;
    showMetadata: boolean;
    onClose: () => void;
    onCopy: () => void;
}

/** 生成详情面板所需的固定元数据。 */
const getMetadata = (frame: FrameRecord, connection: ConnectionRecord | undefined): Array<[string, string]> => [
    [t('time'), formatClock(frame.receivedAt)],
    ...(connection &&
    (connection.targetType === 'page' || connection.targetType === 'worker') &&
    typeof connection.tabId === 'number'
        ? ([[t('tabId'), String(connection.tabId)]] as Array<[string, string]>)
        : []),
    [t('direction'), frame.direction === 'received' ? t('directionReceived') : t('directionSent')],
    ...(frame.simulation
        ? ([
              [
                  t('source'),
                  frame.simulation === 'send'
                      ? t('simulatedSend')
                      : frame.simulation === 'receive'
                        ? t('simulatedReceive')
                        : t('simulatedEvent'),
              ],
          ] as Array<[string, string]>)
        : []),
    [t('size'), formatByteSize(frame.payloadBytes)],
    ['Opcode', `${frame.opcode}${frame.opcode === 1 ? ` (${t('text')})` : ''}`],
    [t('requestId'), frame.requestId],
];

/** 按需展示选中消息，并允许用户手动关闭详情面板。 */
export const FrameDetail = ({
    closeButtonRef,
    copied,
    connection,
    formattedPayload,
    frame,
    showMetadata,
    onClose,
    onCopy,
}: FrameDetailProps) => {
    const [tab, setTab] = useState<'payload' | 'raw'>('payload');

    return (
        <aside
            className="frame-detail"
            onKeyDown={(event) => {
                if (event.key !== 'Escape') return;
                event.preventDefault();
                event.stopPropagation();
                onClose();
            }}
        >
            <section className="detail-section">
                <div className="detail-heading">
                    <h2>{t('messageDetails')}</h2>
                    <button
                        ref={closeButtonRef}
                        className="bare-button"
                        onClick={onClose}
                        aria-label={t('closeDetails')}
                        title={t('closeDetails')}
                        type="button"
                    >
                        <X size={17} />
                    </button>
                </div>
                <dl className="detail-list">
                    {getMetadata(frame, connection).map(([label, value]) => (
                        <div key={label}>
                            <dt>{label}</dt>
                            <dd className={label === t('direction') ? `direction-${frame.direction}` : ''}>{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>
            <section className="payload-section">
                <div className="detail-tabs">
                    <button
                        className={tab === 'payload' ? 'is-active' : ''}
                        onClick={() => setTab('payload')}
                        type="button"
                    >
                        {t('payload')}
                    </button>
                    <button className={tab === 'raw' ? 'is-active' : ''} onClick={() => setTab('raw')} type="button">
                        {t('raw')}
                    </button>
                    <button className="copy-button" onClick={onCopy} type="button">
                        <Copy size={14} />
                        {copied ? t('copied') : t('copy')}
                    </button>
                </div>
                <pre>{tab === 'raw' ? frame.payloadData : formattedPayload}</pre>
            </section>
            {showMetadata && (
                <section className="detail-section metadata-section">
                    <h2>{t('metadata')}</h2>
                    <dl className="detail-list wide">
                        <div>
                            <dt>WebSocket</dt>
                            <dd title={frame.socketUrl}>{frame.socketUrl || displayConnection(frame)}</dd>
                        </div>
                        <div>
                            <dt>{targetTypeLabel(frame.targetType)}</dt>
                            <dd title={frame.targetUrl}>{displayUrl(frame.targetUrl)}</dd>
                        </div>
                        <div>
                            <dt>{t('connectionId')}</dt>
                            <dd>{frame.requestId}</dd>
                        </div>
                    </dl>
                </section>
            )}
        </aside>
    );
};
