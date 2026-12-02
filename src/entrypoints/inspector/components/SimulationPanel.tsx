import { AlertTriangle, ArrowDownToLine, Monitor, Send, Server, X, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';

import { type MessageKey, t } from '../../../i18n/index';
import type { ConnectionRecord, SimulationAction, SimulationResult } from '../../../types/capture';
import { targetTypeLabel } from '../inspector-helpers';
import { InspectorSelect } from './InspectorSelect';

interface SimulationInput {
    action: SimulationAction;
    payload: string;
    closeCode?: number;
    closeReason?: string;
}

interface SimulationPanelProps {
    connection: ConnectionRecord;
    initialDraft?: SimulationDraft;
    onDraftChange: (draft: SimulationDraft) => void;
    pending: boolean;
    result: SimulationResult | null;
    onClose: () => void;
    onExecute: (input: SimulationInput) => void;
}

type SimulationTab = 'send' | 'receive' | 'system';
type SystemEventScope = 'client' | 'server';
type SystemEventKind = 'close' | 'error';
type SystemAction = Extract<SimulationAction, 'client-close' | 'client-error' | 'server-close' | 'server-error'>;

interface ErrorPreset {
    value: string;
    label: MessageKey;
    message: MessageKey;
}

const TABS: Array<{ value: SimulationTab; label: MessageKey; icon: typeof Send }> = [
    { value: 'receive', label: 'simulatedReceive', icon: ArrowDownToLine },
    { value: 'send', label: 'sendMessage', icon: Send },
    { value: 'system', label: 'systemEvents', icon: Zap },
];

const ERROR_PRESETS: Record<SystemEventScope, ErrorPreset[]> = {
    client: [
        { value: 'connection-failed', label: 'connectionFailure', message: 'webSocketFailed' },
        { value: 'network-disconnect', label: 'networkInterruption', message: 'clientNetworkLost' },
        { value: 'protocol-error', label: 'protocolError', message: 'clientProtocolError' },
        { value: 'timeout', label: 'connectionTimeout', message: 'webSocketTimedOut' },
    ],
    server: [
        { value: 'message-format', label: 'invalidFormat', message: 'unreadableMessage' },
        { value: 'internal-error', label: 'internalError', message: 'serverInternalError' },
        { value: 'resource-exhausted', label: 'insufficientResources', message: 'resourcesUnavailable' },
        { value: 'service-restart', label: 'serverRestart', message: 'serverRestarting' },
    ],
};

const resultMessages = {
    '后台连接已断开，请重新打开调试器': 'backgroundLost',
    '后台连接不可用，请重新打开调试器': 'backgroundUnavailable',
    '模拟操作响应超时，请确认当前页面或 Worker 仍在运行': 'simulationNoResponse',
    当前连接已不存在: 'connectionMissing',
    当前连接未处于连接状态: 'connectionNotOpen',
    '当前连接缺少 WebSocket 地址，无法安全定位': 'missingUrl',
    '模拟消息不能超过 1 MB': 'messageTooLarge',
    '客户端主动关闭仅支持代码 1000 或 3000-4999': 'invalidClientCode',
    '关闭原因不能超过 123 字节': 'closeReasonTooLong',
    '当前连接实例映射尚未就绪，请稍后重试': 'mappingNotReady',
    当前连接实例映射已失效: 'mappingExpired',
    当前连接实例已失效: 'instanceExpired',
    目标运行时未返回执行结果: 'missingResult',
    模拟操作执行失败: 'simulationFailed',
    模拟操作执行超时: 'simulationTimeout',
    消息已通过真实连接发送: 'messageSent',
    模拟消息已分发给业务监听器: 'messageDispatched',
    已通过真实连接发起关闭握手: 'closeStarted',
    模拟事件已分发给业务监听器: 'eventDispatched',
    演示消息已发送: 'demoSent',
    演示事件已分发给业务监听器: 'demoDispatched',
} as const satisfies Record<string, MessageKey>;

function translateSimulationResult(message: string): string {
    return Object.hasOwn(resultMessages, message) ? t(resultMessages[message as keyof typeof resultMessages]) : message;
}

export interface SimulationDraft {
    tab: SimulationTab;
    payload: string;
    eventScope: SystemEventScope;
    eventKind: SystemEventKind;
    closeCode: number;
    customCloseReason: string | null;
    errorPreset: string;
    customErrorMessage: string | null;
}
const emptyDraft: SimulationDraft = {
    tab: 'receive',
    payload: '',
    eventScope: 'client',
    eventKind: 'close',
    closeCode: 1000,
    customCloseReason: null,
    errorPreset: ERROR_PRESETS.client[0]!.value,
    customErrorMessage: null,
};

/** 提供真实发送、模拟接收以及客户端和服务端事件调试。 */
export const SimulationPanel = ({
    connection,
    initialDraft,
    onDraftChange,
    pending,
    result,
    onClose,
    onExecute,
}: SimulationPanelProps) => {
    const [draft, setDraft] = useState(initialDraft ?? emptyDraft);
    const { tab, payload, eventScope, eventKind, closeCode, customCloseReason, errorPreset, customErrorMessage } =
        draft;
    const editDraft = (changes: Partial<SimulationDraft>) => {
        const next = { ...draft, ...changes };
        setDraft(next);
        onDraftChange(next);
    };
    const closeReason = customCloseReason ?? t(eventScope === 'client' ? 'clientClosed' : 'serverClosed');
    const preset = ERROR_PRESETS[eventScope].find((item) => item.value === errorPreset)!;
    const errorMessage = customErrorMessage ?? t(preset.message);
    const [validationError, setValidationError] = useState<MessageKey | null>(null);
    const [resultVisible, setResultVisible] = useState(true);

    /** 清除当前校验和上一次操作反馈。 */
    const clearFeedback = (): void => {
        setValidationError(null);
        setResultVisible(false);
    };

    /** 校验输入并向当前连接提交模拟操作。 */
    const submit = (): void => {
        if (tab !== 'system' && payload.length === 0) {
            setValidationError('enterPayload');
            setResultVisible(false);
            return;
        }
        if (tab === 'system' && eventKind === 'close') {
            const validRange = Number.isInteger(closeCode) && closeCode >= 1000 && closeCode <= 4999;
            const validClientCode = closeCode === 1000 || (closeCode >= 3000 && closeCode <= 4999);
            if (!validRange || (eventScope === 'client' && !validClientCode)) {
                setValidationError(eventScope === 'client' ? 'clientCloseCodeRange' : 'closeCodeRange');
                setResultVisible(false);
                return;
            }
        }
        if (tab === 'system' && eventKind === 'error' && errorMessage.trim().length === 0) {
            setValidationError('enterError');
            setResultVisible(false);
            return;
        }
        clearFeedback();
        const action: SimulationAction = tab === 'system' ? (`${eventScope}-${eventKind}` as SystemAction) : tab;
        onExecute({
            action,
            payload: tab === 'system' && eventKind === 'error' ? errorMessage.trim() : payload,
            closeCode,
            closeReason,
        });
    };

    /** 切换主功能页签并清理上一次执行反馈。 */
    const chooseTab = (value: SimulationTab): void => {
        editDraft({ tab: value });
        clearFeedback();
    };

    /** 切换事件来源，并加载与来源匹配的默认文案。 */
    const chooseEventScope = (scope: SystemEventScope): void => {
        const preset = ERROR_PRESETS[scope][0]!;
        editDraft({ eventScope: scope, errorPreset: preset.value, customErrorMessage: null, customCloseReason: null });
        clearFeedback();
    };

    /** 切换错误场景并同步可编辑的错误文案。 */
    const chooseErrorPreset = (value: string): void => {
        const preset = ERROR_PRESETS[eventScope].find((item) => item.value === value);
        if (!preset) return;
        editDraft({ errorPreset: value, customErrorMessage: null });
        clearFeedback();
    };

    /** 接收新的执行结果并清理当前输入校验。 */
    useEffect(() => {
        if (!result) return;
        setResultVisible(true);
        setValidationError(null);
    }, [result]);

    const systemActionLabel =
        eventKind === 'close'
            ? eventScope === 'client'
                ? t('closeClient')
                : t('simulateServerClose')
            : eventScope === 'client'
              ? t('triggerClientError')
              : t('simulateServerError');

    const notice =
        tab === 'send'
            ? t('sendWarning')
            : tab === 'receive'
              ? t('receiveWarning')
              : eventScope === 'client' && eventKind === 'close'
                ? t('closeWarning')
                : t('syntheticWarning');

    return (
        <aside className="frame-detail simulation-panel">
            <section className="detail-section">
                <div className="detail-heading">
                    <h2>{t('simulator')}</h2>
                    <button className="bare-button" onClick={onClose} aria-label={t('closeSimulator')} type="button">
                        <X size={17} />
                    </button>
                </div>
                <dl className="detail-list wide">
                    <div>
                        <dt>WebSocket</dt>
                        <dd title={connection.url}>{connection.url}</dd>
                    </div>
                    <div>
                        <dt>{t('context')}</dt>
                        <dd>{targetTypeLabel(connection.targetType)}</dd>
                    </div>
                    <div>
                        <dt>{t('status')}</dt>
                        <dd className="direction-received">{t('connected')}</dd>
                    </div>
                </dl>
            </section>

            <section className="payload-section simulation-body">
                <div className="detail-tabs simulation-mode-tabs" role="tablist" aria-label={t('simulationMode')}>
                    {TABS.map(({ value, label, icon: Icon }) => (
                        <button
                            aria-selected={tab === value}
                            className={tab === value ? 'is-active' : ''}
                            key={value}
                            onClick={() => chooseTab(value)}
                            role="tab"
                            type="button"
                        >
                            <Icon size={14} />
                            {t(label)}
                        </button>
                    ))}
                </div>

                <div className="simulation-form">
                    {tab === 'system' ? (
                        <>
                            <div className="simulation-scope-block">
                                <div className="simulation-scope-tabs" role="tablist" aria-label={t('eventSource')}>
                                    <button
                                        aria-selected={eventScope === 'client'}
                                        className={eventScope === 'client' ? 'is-active' : ''}
                                        onClick={() => chooseEventScope('client')}
                                        role="tab"
                                        type="button"
                                    >
                                        <Monitor size={14} />
                                        {t('clientEvent')}
                                    </button>
                                    <button
                                        aria-selected={eventScope === 'server'}
                                        className={eventScope === 'server' ? 'is-active' : ''}
                                        onClick={() => chooseEventScope('server')}
                                        role="tab"
                                        type="button"
                                    >
                                        <Server size={14} />
                                        {t('serverEvent')}
                                    </button>
                                </div>
                                <p className="simulation-scope-copy">
                                    {eventScope === 'client' ? t('clientEventHint') : t('serverEventHint')}
                                </p>
                            </div>
                            <label className="simulation-field">
                                <span>{t('eventType')}</span>
                                <InspectorSelect
                                    value={eventKind}
                                    onChange={(event) => {
                                        editDraft({ eventKind: event.target.value as SystemEventKind });
                                        clearFeedback();
                                    }}
                                >
                                    <option value="close">{t('closeEvent')}</option>
                                    <option value="error">{t('errorEvent')}</option>
                                </InspectorSelect>
                            </label>
                            {eventKind === 'close' ? (
                                <div className="simulation-close-fields">
                                    <label className="simulation-field">
                                        <span>{t('closeCode')}</span>
                                        <input
                                            max={4999}
                                            min={1000}
                                            onChange={(event) => {
                                                editDraft({ closeCode: Number(event.target.value) });
                                                clearFeedback();
                                            }}
                                            type="number"
                                            value={closeCode}
                                        />
                                    </label>
                                    <label className="simulation-field">
                                        <span>{t('closeReason')}</span>
                                        <input
                                            maxLength={123}
                                            onChange={(event) => {
                                                editDraft({ customCloseReason: event.target.value });
                                                clearFeedback();
                                            }}
                                            value={closeReason}
                                        />
                                    </label>
                                </div>
                            ) : (
                                <>
                                    <label className="simulation-field">
                                        <span>{t('errorScenario')}</span>
                                        <InspectorSelect
                                            value={errorPreset}
                                            onChange={(event) => chooseErrorPreset(event.target.value)}
                                        >
                                            {ERROR_PRESETS[eventScope].map((preset) => (
                                                <option key={preset.value} value={preset.value}>
                                                    {t(preset.label)}
                                                </option>
                                            ))}
                                        </InspectorSelect>
                                    </label>
                                    <label className="simulation-field">
                                        <span>{t('errorMessage')}</span>
                                        <input
                                            onChange={(event) => {
                                                editDraft({ customErrorMessage: event.target.value });
                                                clearFeedback();
                                            }}
                                            value={errorMessage}
                                        />
                                    </label>
                                </>
                            )}
                        </>
                    ) : (
                        <label className="simulation-field simulation-payload">
                            <span>{t('messageContent')}</span>
                            <textarea
                                onChange={(event) => {
                                    editDraft({ payload: event.target.value });
                                    clearFeedback();
                                }}
                                placeholder={tab === 'send' ? t('sendPlaceholder') : t('receivePlaceholder')}
                                spellCheck={false}
                                value={payload}
                            />
                        </label>
                    )}

                    <div className="simulation-notice">
                        <AlertTriangle size={15} />
                        <p>{notice}</p>
                    </div>

                    {validationError && (
                        <p className="simulation-result is-error" role="alert">
                            {t(validationError)}
                        </p>
                    )}

                    {resultVisible && result && (
                        <p className={`simulation-result ${result.success ? 'is-success' : 'is-error'}`} role="status">
                            {translateSimulationResult(result.message)}
                        </p>
                    )}

                    <button className="simulation-submit" disabled={pending} onClick={submit} type="button">
                        {tab === 'send' ? (
                            <Send size={15} />
                        ) : tab === 'receive' ? (
                            <ArrowDownToLine size={15} />
                        ) : (
                            <Zap size={15} />
                        )}
                        {pending
                            ? t('running')
                            : tab === 'send'
                              ? t('sendToServer')
                              : tab === 'receive'
                                ? t('simulateIncoming')
                                : systemActionLabel}
                    </button>
                </div>
            </section>
        </aside>
    );
};
