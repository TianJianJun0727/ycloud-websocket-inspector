<script module lang="ts">
    import type { SimulationAction } from '../../../types/capture';
    type SimulationTab = 'send' | 'receive' | 'system';
    type SystemEventScope = 'client' | 'server';
    type SystemEventKind = 'close' | 'error';
    type SystemAction = Extract<SimulationAction, 'client-close' | 'client-error' | 'server-close' | 'server-error'>;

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
</script>

<script lang="ts">
    import { Label } from '@/lib/components/ui/label';
    import { Textarea } from '@/lib/components/ui/textarea';
    import { Input } from '@/lib/components/ui/input';
    import { Button } from '@/lib/components/ui/button';
    import { untrack } from 'svelte';
    import { AlertTriangle, ArrowDownToLine, Monitor, Send, Server, X, Zap } from '@lucide/svelte';

    import { type MessageKey, t } from '../language';
    import type { ConnectionRecord, SimulationResult } from '../../../types/capture';
    import { targetTypeLabel } from '../inspector-helpers';
    import * as NativeSelect from '@/lib/components/ui/native-select';

    interface SimulationInput {
        action: SimulationAction;
        payload: string;
        closeCode?: number;
        closeReason?: string;
    }

    interface SimulationPanelProps {
        connection: ConnectionRecord;
        initialDraft?: Partial<SimulationDraft>;
        onDraftChange: (draft: SimulationDraft) => void;
        pending: boolean;
        result: SimulationResult | null;
        onClose: () => void;
        onExecute: (input: SimulationInput) => void;
    }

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
        return Object.hasOwn(resultMessages, message)
            ? t(resultMessages[message as keyof typeof resultMessages])
            : message;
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
    let { connection, initialDraft, onDraftChange, pending, result, onClose, onExecute }: SimulationPanelProps =
        $props();
    let draft = $state.raw(untrack(() => ({ ...emptyDraft, ...initialDraft })));
    const { tab, payload, eventScope, eventKind, closeCode, customCloseReason, errorPreset, customErrorMessage } =
        $derived(draft);
    const editDraft = (changes: Partial<SimulationDraft>) => {
        const next = { ...draft, ...changes };
        draft = next;
        onDraftChange(next);
    };
    const closeReason = $derived(customCloseReason ?? t(eventScope === 'client' ? 'clientClosed' : 'serverClosed'));
    const preset = $derived(ERROR_PRESETS[eventScope].find((item) => item.value === errorPreset)!);
    const errorMessage = $derived(customErrorMessage ?? t(preset.message));
    let validationError = $state<MessageKey | null>(null);
    let resultVisible = $state(true);
    const clearFeedback = (): void => {
        validationError = null;
        resultVisible = false;
    };
    const submit = (): void => {
        if (tab !== 'system' && payload.length === 0) {
            validationError = 'enterPayload';
            resultVisible = false;
            return;
        }
        if (tab === 'system' && eventKind === 'close') {
            const validRange = Number.isInteger(closeCode) && closeCode >= 1000 && closeCode <= 4999;
            const validClientCode = closeCode === 1000 || (closeCode >= 3000 && closeCode <= 4999);
            if (!validRange || (eventScope === 'client' && !validClientCode)) {
                validationError = eventScope === 'client' ? 'clientCloseCodeRange' : 'closeCodeRange';
                resultVisible = false;
                return;
            }
        }
        if (tab === 'system' && eventKind === 'error' && errorMessage.trim().length === 0) {
            validationError = 'enterError';
            resultVisible = false;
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
    const chooseTab = (value: SimulationTab): void => {
        editDraft({ tab: value });
        clearFeedback();
    };
    const chooseEventScope = (scope: SystemEventScope): void => {
        const preset = ERROR_PRESETS[scope][0]!;
        editDraft({ eventScope: scope, errorPreset: preset.value, customErrorMessage: null, customCloseReason: null });
        clearFeedback();
    };
    const chooseErrorPreset = (value: string): void => {
        const preset = ERROR_PRESETS[eventScope].find((item) => item.value === value);
        if (!preset) return;
        editDraft({ errorPreset: value, customErrorMessage: null });
        clearFeedback();
    };
    $effect(() => {
        if (!result) return;
        resultVisible = true;
        validationError = null;
    });
    const systemActionLabel = $derived(
        eventKind === 'close'
            ? eventScope === 'client'
                ? t('closeClient')
                : t('simulateServerClose')
            : eventScope === 'client'
              ? t('triggerClientError')
              : t('simulateServerError'),
    );
    const notice = $derived(
        tab === 'send'
            ? t('sendWarning')
            : tab === 'receive'
              ? t('receiveWarning')
              : eventScope === 'client' && eventKind === 'close'
                ? t('closeWarning')
                : t('syntheticWarning'),
    );
</script>

<aside class="frame-detail simulation-panel">
    <section class="detail-section">
        <div class="detail-heading">
            <h2>{t('simulator')}</h2>
            <Button class="bare-button" onclick={onClose} aria-label={t('closeSimulator')} type="button">
                <X size={17} />
            </Button>
        </div>
        <dl class="detail-list wide">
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
                <dd class="direction-received">{t('connected')}</dd>
            </div>
        </dl>
    </section>

    <section class="payload-section simulation-body">
        <div class="detail-tabs simulation-mode-tabs" role="tablist" aria-label={t('simulationMode')}>
            {#each TABS as { value, label, icon: Icon } (value)}<Button
                    aria-selected={tab === value}
                    class={tab === value ? 'is-active' : ''}
                    onclick={() => chooseTab(value)}
                    role="tab"
                    type="button"
                >
                    <Icon size={14} />
                    {t(label)}
                </Button>{/each}
        </div>

        <div class="simulation-form">
            {#if tab === 'system'}
                <div class="simulation-scope-block">
                    <div class="simulation-scope-tabs" role="tablist" aria-label={t('eventSource')}>
                        <Button
                            aria-selected={eventScope === 'client'}
                            class={eventScope === 'client' ? 'is-active' : ''}
                            onclick={() => chooseEventScope('client')}
                            role="tab"
                            type="button"
                        >
                            <Monitor size={14} />
                            {t('clientEvent')}
                        </Button>
                        <Button
                            aria-selected={eventScope === 'server'}
                            class={eventScope === 'server' ? 'is-active' : ''}
                            onclick={() => chooseEventScope('server')}
                            role="tab"
                            type="button"
                        >
                            <Server size={14} />
                            {t('serverEvent')}
                        </Button>
                    </div>
                    <p class="simulation-scope-copy">
                        {eventScope === 'client' ? t('clientEventHint') : t('serverEventHint')}
                    </p>
                </div>
                <Label class="simulation-field">
                    <span>{t('eventType')}</span>
                    <NativeSelect.Root
                        value={eventKind}
                        onchange={(event) => {
                            editDraft({ eventKind: event.currentTarget.value as SystemEventKind });
                            clearFeedback();
                        }}
                    >
                        <NativeSelect.Option value="close">{t('closeEvent')}</NativeSelect.Option>
                        <NativeSelect.Option value="error">{t('errorEvent')}</NativeSelect.Option>
                    </NativeSelect.Root>
                </Label>
                {#if eventKind === 'close'}<div class="simulation-close-fields">
                        <Label class="simulation-field">
                            <span>{t('closeCode')}</span>
                            <Input
                                max={4999}
                                min={1000}
                                oninput={(event) => {
                                    editDraft({ closeCode: Number(event.currentTarget.value) });
                                    clearFeedback();
                                }}
                                type="number"
                                value={closeCode}
                            />
                        </Label>
                        <Label class="simulation-field">
                            <span>{t('closeReason')}</span>
                            <Input
                                maxlength={123}
                                oninput={(event) => {
                                    editDraft({ customCloseReason: event.currentTarget.value });
                                    clearFeedback();
                                }}
                                value={closeReason}
                            />
                        </Label>
                    </div>{:else}
                    <Label class="simulation-field">
                        <span>{t('errorScenario')}</span>
                        <NativeSelect.Root
                            value={errorPreset}
                            onchange={(event) => chooseErrorPreset(event.currentTarget.value)}
                        >
                            {#each ERROR_PRESETS[eventScope] as preset (preset.value)}<NativeSelect.Option
                                    value={preset.value}
                                >
                                    {t(preset.label)}
                                </NativeSelect.Option>{/each}
                        </NativeSelect.Root>
                    </Label>
                    <Label class="simulation-field">
                        <span>{t('errorMessage')}</span>
                        <Input
                            oninput={(event) => {
                                editDraft({ customErrorMessage: event.currentTarget.value });
                                clearFeedback();
                            }}
                            value={errorMessage}
                        />
                    </Label>
                {/if}
            {:else}<Label class="simulation-field simulation-payload">
                    <span>{t('messageContent')}</span>
                    <Textarea
                        oninput={(event) => {
                            editDraft({ payload: event.currentTarget.value });
                            clearFeedback();
                        }}
                        placeholder={tab === 'send' ? t('sendPlaceholder') : t('receivePlaceholder')}
                        spellcheck={false}
                        value={payload}
                    ></Textarea>
                </Label>{/if}

            <div class="simulation-notice">
                <AlertTriangle size={15} />
                <p>{notice}</p>
            </div>

            {#if validationError}<p class="simulation-result is-error" role="alert">
                    {t(validationError)}
                </p>{/if}

            {#if resultVisible && result}<p
                    class={`simulation-result ${result.success ? 'is-success' : 'is-error'}`}
                    role="status"
                >
                    {translateSimulationResult(result.message)}
                </p>{/if}

            <Button class="simulation-submit" disabled={pending} onclick={submit} type="button">
                {#if tab === 'send'}<Send size={15} />{:else if tab === 'receive'}<ArrowDownToLine
                        size={15}
                    />{:else}<Zap size={15} />{/if}
                {pending
                    ? t('running')
                    : tab === 'send'
                      ? t('sendToServer')
                      : tab === 'receive'
                        ? t('simulateIncoming')
                        : systemActionLabel}
            </Button>
        </div>
    </section>
</aside>
