<script lang="ts">
    import * as Resizable from '@/lib/components/ui/resizable';
    import { browser } from 'wxt/browser';

    import { onMount, untrack } from 'svelte';
    import { createSubscriber } from 'svelte/reactivity';
    import { t, getLanguage } from './language';
    import { FRAME_STORE_LIMITS } from '../../lib/frame-store';
    import { parseJsonPayload } from '../../lib/frame-utils';
    import {
        bucketFramesByConnection,
        isActiveDiagnostic,
        matchesTextFilter,
        mergeFrameBuckets,
        orderRecentFrames,
        resolveConnectionRecords,
    } from '../../lib/inspector-utils';
    import { savePreference, type SavedPreferences } from '../../lib/preferences';
    import type {
        CaptureDiagnostic,
        CaptureTarget,
        ConnectionFilter,
        ConnectionRecord,
        FrameRecord,
        InspectorCommand,
        InspectorMessage,
        InspectorPort,
        SimulationAction,
        SimulationResult,
    } from '../../types/capture';
    import ConnectionSidebar from './components/ConnectionSidebar.svelte';
    import FrameDetail from './components/FrameDetail.svelte';
    import FrameToolbar from './components/FrameToolbar.svelte';
    import InspectorHeader from './components/InspectorHeader.svelte';
    import SimulationPanel, { type SimulationDraft } from './components/SimulationPanel.svelte';
    import {
        collectConnectionDomains,
        filterConnections,
        parseConnectionListFilters,
        serializeConnectionListFilters,
    } from './connection-list-filter';
    import { parseConnectionGroup, parseConnectionListSort, sortConnections } from './connection-list-sort';
    import { createDemoPort } from './demo-port';
    import { buildConnections } from './inspector-helpers';
    import { DEFAULT_DISPLAY_SETTINGS, DEFAULT_SCAN_INTERVAL_MS, SCAN_INTERVAL_OPTIONS } from './settings';
    import {
        readColorMode,
        readThemePreference,
        subscribeSystemColor,
        resolveDarkMode,
        resolveThemeSeason,
        type ColorMode,
        type ThemePreference,
    } from './theme';
    import { watchPreference } from './saved-preference.svelte';
    import VirtualizedFrameTable from './VirtualizedFrameTable.svelte';

    const LIMITS = FRAME_STORE_LIMITS;
    const demo = new URLSearchParams(location.search).get('demo') === '1';

    interface RuntimeState {
        generation: number;
        frameBuckets: Record<string, FrameRecord[]>;
        targets: CaptureTarget[];
        connections: ConnectionRecord[] | null;
        diagnostics: CaptureDiagnostic[];
        limits: typeof LIMITS;
        scanning: boolean;
        disconnected: boolean;
    }

    const INITIAL_RUNTIME: RuntimeState = {
        generation: 0,
        frameBuckets: {},
        targets: [],
        connections: null,
        diagnostics: [],
        limits: LIMITS,
        scanning: true,
        disconnected: false,
    };
    const DEFAULT_FILTER: ConnectionFilter = { direction: 'all', search: '' };
    /** 从本地存储安全恢复消息显示设置。 */
    const readDisplaySettings = (raw?: string): typeof DEFAULT_DISPLAY_SETTINGS => {
        const defaults = DEFAULT_DISPLAY_SETTINGS;
        try {
            if (!raw) return defaults;
            const parsed: unknown = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return defaults;
            const record = parsed as Record<string, unknown>;
            return {
                hideHeartbeat:
                    typeof record.hideHeartbeat === 'boolean' ? record.hideHeartbeat : defaults.hideHeartbeat,
                heartbeatMessages:
                    typeof record.heartbeatMessages === 'string'
                        ? record.heartbeatMessages
                        : defaults.heartbeatMessages,
                showMetadata: typeof record.showMetadata === 'boolean' ? record.showMetadata : defaults.showMetadata,
            };
        } catch {
            return defaults;
        }
    };

    /** 将 Chrome Runtime Port 收敛为 Inspector 与演示环境共用的通信接口。 */
    const createRuntimePort = (): InspectorPort | null => {
        const runtimePort = browser?.runtime?.connect?.({ name: 'shared-worker-ws-inspector' });
        if (!runtimePort) return null;
        return {
            onMessage: {
                addListener: (listener) =>
                    runtimePort.onMessage.addListener((message: unknown) => listener(message as InspectorMessage)),
            },
            onDisconnect: { addListener: (listener) => runtimePort.onDisconnect.addListener(listener) },
            postMessage: (message) => runtimePort.postMessage(message),
            disconnect: () => runtimePort.disconnect(),
        };
    };

    /** 按消息代际合并后台快照与增量帧，丢弃迟到的旧会话数据。 */
    const reduceRuntimeMessage = (runtime: RuntimeState, message: InspectorMessage): RuntimeState => {
        const generation =
            typeof message.generation === 'number' && Number.isFinite(message.generation)
                ? message.generation
                : runtime.generation;
        if (generation < runtime.generation) return runtime;
        if (message.type === 'frame' || message.type === 'frame-batch') {
            const incoming =
                message.type === 'frame-batch' ? message.frames || [] : message.frame ? [message.frame] : [];
            return {
                ...runtime,
                generation,
                frameBuckets: mergeFrameBuckets(
                    generation > runtime.generation ? {} : runtime.frameBuckets,
                    incoming,
                    message.evictedFrameIds || [],
                    message.limits?.maxFramesPerConnection || LIMITS.maxFramesPerConnection,
                ),
                limits: message.limits || runtime.limits,
            };
        }
        if (message.type === 'cleared') return { ...runtime, generation, frameBuckets: {} };
        if (message.type === 'connection-cleared') {
            const frameBuckets = { ...runtime.frameBuckets };
            if (message.connectionKey) delete frameBuckets[message.connectionKey];
            return { ...runtime, generation, frameBuckets };
        }
        if (message.type === 'state' || message.type === 'status') {
            return {
                ...runtime,
                generation,
                frameBuckets:
                    message.frameBuckets ||
                    (Array.isArray(message.frames) ? bucketFramesByConnection(message.frames) : runtime.frameBuckets),
                targets: Array.isArray(message.targets) ? message.targets : runtime.targets,
                connections: Array.isArray(message.connections) ? message.connections : runtime.connections,
                diagnostics: Array.isArray(message.diagnostics) ? message.diagnostics : runtime.diagnostics,
                limits: message.limits || runtime.limits,
                scanning: typeof message.scanning === 'boolean' ? message.scanning : runtime.scanning,
                disconnected: false,
            };
        }
        return runtime;
    };

    /** 组织 Inspector 状态和副作用，将具体视图交给独立 Svelte 组件。 */
    let { saved }: { saved: SavedPreferences } = $props();
    const startup = untrack(() => saved);
    const storedInterval = Number(startup.get('scan-interval'));
    const initialInterval = SCAN_INTERVAL_OPTIONS.includes(storedInterval) ? storedInterval : DEFAULT_SCAN_INTERVAL_MS;
    let displaySettings = $state.raw(readDisplaySettings(startup.get('display-settings-v1')));
    watchPreference('display-settings-v1', () => displaySettings, JSON.stringify);
    const { hideHeartbeat, showMetadata, heartbeatMessages: heartbeatMessagesText } = $derived(displaySettings);
    const { locale, preference: language } = $derived(getLanguage());
    $effect(() => {
        document.documentElement.lang = locale;
        document.title = t('extensionName');
    });
    let portRef: InspectorPort | null = null;

    let frameNavigation = $state<ReturnType<typeof VirtualizedFrameTable>>();
    let detailClose = $state<HTMLButtonElement | null>(null);
    let returnToFrame: number | null = null;
    let focusDetail = false;
    const simulationDrafts = new Map<string, SimulationDraft>();
    let simulationTimeout: number | null = null;
    let activeSimulationId: string | null = null;
    let runtime = $state.raw<RuntimeState>(INITIAL_RUNTIME);
    let scanIntervalMs = $state(initialInterval);
    let diagnosticTime = $state(Date.now());
    let selectedConnection = $state<string | null>(null);
    let connectionFilters = $state.raw(parseConnectionListFilters(startup.get('connection-filters-v1') ?? null));
    watchPreference('connection-filters-v1', () => connectionFilters, serializeConnectionListFilters);
    let connectionGroup = $state.raw(parseConnectionGroup(startup.get('connection-group-v1') ?? null));
    watchPreference('connection-group-v1', () => connectionGroup, String);
    let connectionSort = $state.raw(parseConnectionListSort(startup.get('connection-sort-v2') ?? null));
    watchPreference('connection-sort-v2', () => connectionSort, JSON.stringify);
    let selectedFrameId = $state<number | null>(null);
    let filters = $state.raw<Record<string, ConnectionFilter>>({});
    let sortOrder = $state.raw<'asc' | 'desc'>(startup.get('frame-sort-v1') === 'desc' ? 'desc' : 'asc');
    watchPreference('frame-sort-v1', () => sortOrder, String);
    let themePreference = $state<ThemePreference>(readThemePreference(startup.get('theme')));
    let season = $state.raw(resolveThemeSeason(untrack(() => themePreference)));
    let colorMode = $state<ColorMode>(readColorMode(startup.get('color-mode')));
    const trackSystemColor = createSubscriber(subscribeSystemColor);
    const dark = $derived.by(() => {
        trackSystemColor();
        return resolveDarkMode(colorMode);
    });
    let followLatest = $state(true);
    let copied = $state(false);
    let simulationOpen = $state(false);
    let simulationPending = $state(false);
    let simulationResult = $state.raw<SimulationResult | null>(null);
    let simulationSessionId = $state(0);
    const records = $derived(
        resolveConnectionRecords(runtime.connections, buildConnections(runtime.targets, runtime.frameBuckets)),
    );
    const connections = $derived(
        records.map((connection) => ({
            ...connection,
            frameCount: runtime.frameBuckets[connection.key]?.length || 0,
        })),
    );
    const filteredConnections = $derived(
        sortConnections(filterConnections(connections, connectionFilters), connectionSort),
    );
    const connectionDomains = $derived(collectConnectionDomains(connections));
    const activeFilter = $derived(selectedConnection ? filters[selectedConnection] || DEFAULT_FILTER : DEFAULT_FILTER);
    const selectedFrames = $derived(selectedConnection ? runtime.frameBuckets[selectedConnection] || [] : []);
    const heartbeatMessages = $derived(
        heartbeatMessagesText
            .split(',')
            .map((value) => value.trim().toLowerCase())
            .filter(Boolean),
    );
    const filteredFrames = $derived(
        selectedFrames.filter(
            (frame) =>
                (activeFilter.direction === 'all' || frame.direction === activeFilter.direction) &&
                (!hideHeartbeat || !heartbeatMessages.includes(frame.payloadData.trim().toLowerCase())) &&
                matchesTextFilter([frame.socketUrl, frame.targetUrl, frame.payloadData], activeFilter.search),
        ),
    );
    const recentFrames = $derived(orderRecentFrames(filteredFrames, 'asc', filteredFrames.length));
    const visibleFrames = $derived(sortOrder === 'asc' ? recentFrames : [...recentFrames].reverse());
    const selectedFrame = $derived(selectedFrames.find(({ id }) => id === selectedFrameId));
    const selectedConnectionData = $derived(connections.find(({ key }) => key === selectedConnection));
    $effect(() => {
        const currentKeys = new Set(records.filter((record) => record.status !== 'closed').map((record) => record.key));
        for (const key of simulationDrafts.keys()) {
            if (!currentKeys.has(key)) simulationDrafts.delete(key);
        }
    });
    $effect(() => {
        if (selectedFrameId === null && returnToFrame !== null) {
            frameNavigation?.focusFrame(returnToFrame);
            returnToFrame = null;
        }
        if (detailClose && focusDetail) {
            detailClose.focus();
            focusDetail = false;
        }
    });
    const activeConnections = $derived(connections.filter(({ status }) => status !== 'closed'));
    const paused = $derived(activeConnections.some(({ capturePaused }) => capturePaused));
    const storageError = $derived(
        runtime.diagnostics.find(({ level, source }) => level === 'error' && source === 'storage'),
    );
    const captureError = $derived(
        runtime.diagnostics.find(
            (item) =>
                item.level === 'error' &&
                item.source !== 'storage' &&
                isActiveDiagnostic(item, Math.max(diagnosticTime, Date.now())) &&
                (!item.targetId || item.targetId === selectedConnectionData?.targetId),
        ),
    );
    const totalFrames = $derived(Object.values(runtime.frameBuckets).reduce((sum, bucket) => sum + bucket.length, 0));
    const parsedPayload = $derived(
        selectedFrame ? parseJsonPayload(selectedFrame.payloadData, selectedFrame.opcode) : null,
    );
    const formattedPayload = $derived(
        selectedFrame
            ? `${parsedPayload ? JSON.stringify(parsedPayload, null, 2) : selectedFrame.payloadData}${selectedFrame.truncated ? '\n\n' + t('truncated') : ''}`
            : t('selectMessage'),
    );
    const send = (message: InspectorCommand): void => portRef?.postMessage(message);
    const chooseTheme = (value: ThemePreference): void => {
        themePreference = value;
        const nextSeason = resolveThemeSeason(value);
        season = nextSeason;
        void savePreference('theme', value);
    };
    const chooseColorMode = (value: ColorMode): void => {
        colorMode = value;
        void savePreference('color-mode', value);
    };
    onMount(() => {
        const port = demo ? createDemoPort() : createRuntimePort();
        portRef = port;
        if (!port) {
            runtime = { ...runtime, scanning: false, disconnected: true };
            return;
        }
        port.postMessage({ type: 'set-scan-interval', intervalMs: initialInterval });
        port.onMessage.addListener((message) => {
            if (message.type === 'simulation-result' && message.simulationResult) {
                if (message.simulationResult.operationId !== activeSimulationId) return;
                if (simulationTimeout !== null) window.clearTimeout(simulationTimeout);
                simulationTimeout = null;
                activeSimulationId = null;
                simulationResult = message.simulationResult;
                simulationPending = false;
                return;
            }
            runtime = reduceRuntimeMessage(runtime, message);
        });
        port.onDisconnect.addListener(() => {
            if (simulationTimeout !== null) window.clearTimeout(simulationTimeout);
            simulationTimeout = null;
            activeSimulationId = null;
            simulationPending = false;
            simulationResult = {
                operationId: crypto.randomUUID(),
                success: false,
                message: '后台连接已断开，请重新打开调试器',
            };
            runtime = { ...runtime, scanning: false, disconnected: true };
        });
        return () => {
            if (simulationTimeout !== null) window.clearTimeout(simulationTimeout);
            port.disconnect();
            portRef = null;
        };
    });
    $effect(() => {
        const now = diagnosticTime;
        const nextExpiry = runtime.diagnostics.reduce<number | null>((nearest, diagnostic) => {
            if (!diagnostic.expiresAt || diagnostic.expiresAt <= now) return nearest;
            return nearest === null ? diagnostic.expiresAt : Math.min(nearest, diagnostic.expiresAt);
        }, null);
        if (nextExpiry === null) return;
        /** 在最近一条瞬时诊断到期后触发重渲染，避免状态依赖后续后台消息刷新。 */
        const timer = window.setTimeout(() => (diagnosticTime = Date.now()), Math.max(0, nextExpiry - Date.now() + 1));
        return () => window.clearTimeout(timer);
    });
    $effect(() => {
        document.documentElement.dataset.season = season;
        document.documentElement.dataset.colorMode = dark ? 'dark' : 'light';
    });
    $effect(() => {
        if (themePreference !== 'auto') return;
        /** 定期依据电脑本地月份同步自动主题。 */
        const syncSeason = (): void => {
            const nextSeason = resolveThemeSeason('auto');
            season = nextSeason;
        };
        const timer = window.setInterval(syncSeason, 60 * 60 * 1000);
        document.addEventListener('visibilitychange', syncSeason);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', syncSeason);
        };
    });
    $effect(() => {
        if (selectedConnection !== null && !connections.some(({ key }) => key === selectedConnection))
            selectedConnection = null;
    });
    const updateFilter = <Key extends keyof ConnectionFilter>(name: Key, value: ConnectionFilter[Key]): void => {
        if (!selectedConnection) return;
        filters = {
            ...filters,
            [selectedConnection]: { ...DEFAULT_FILTER, ...filters[selectedConnection], [name]: value },
        };
    };
    const toggleSort = (): void => {
        const nextOrder = sortOrder === 'asc' ? 'desc' : 'asc';
        sortOrder = nextOrder;
    };
    const exportFrames = (format: 'json' | 'ndjson'): void => {
        if (!visibleFrames.length) return;
        const link = document.createElement('a');
        const file =
            format === 'ndjson'
                ? new Blob(
                      visibleFrames.map((frame) => JSON.stringify(frame) + '\n'),
                      { type: 'application/x-ndjson' },
                  )
                : new Blob(
                      [
                          JSON.stringify(
                              {
                                  exportedAt: new Date().toISOString(),
                                  generation: runtime.generation,
                                  connection: selectedConnectionData,
                                  directionFilter: activeFilter.direction,
                                  search: activeFilter.search,
                                  frames: visibleFrames,
                              },
                              null,
                              2,
                          ),
                      ],
                      { type: 'application/json' },
                  );
        link.href = URL.createObjectURL(file);
        link.download = `websocket-frames-${Date.now()}.${format}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    const copyPayload = async (): Promise<void> => {
        if (!selectedFrame) return;
        await navigator.clipboard.writeText(selectedFrame.payloadData);
        copied = true;
        setTimeout(() => (copied = false), 1200);
    };
    const selectFrame = (id: number, fromKeyboard = false): void => {
        focusDetail = fromKeyboard;
        if (fromKeyboard && selectedFrameId === id) detailClose?.focus();
        simulationOpen = false;
        selectedFrameId = id;
    };
    const resetSimulation = (): void => {
        if (simulationTimeout !== null) window.clearTimeout(simulationTimeout);
        simulationTimeout = null;
        activeSimulationId = null;
        simulationPending = false;
        simulationResult = null;
    };
    const selectConnection = (key: string): void => {
        resetSimulation();
        selectedConnection = key;
        selectedFrameId = null;
        simulationOpen = false;
    };
    const clearSelectedConnection = (): void => {
        if (!selectedConnectionData) return;
        send({
            type: 'clear-connection',
            targetId: selectedConnectionData.targetId,
            requestId: selectedConnectionData.requestId,
        });
    };
    const openSimulator = (): void => {
        resetSimulation();
        simulationSessionId = simulationSessionId + 1;
        selectedFrameId = null;
        simulationOpen = true;
    };
    const closeSimulator = (): void => {
        resetSimulation();
        simulationOpen = false;
    };
    const executeSimulation = (input: {
        action: SimulationAction;
        payload: string;
        closeCode?: number;
        closeReason?: string;
    }): void => {
        if (!selectedConnectionData || selectedConnectionData.status !== 'open') return;
        if (!portRef || runtime.disconnected) {
            simulationPending = false;
            simulationResult = {
                operationId: crypto.randomUUID(),
                success: false,
                message: '后台连接不可用，请重新打开调试器',
            };
            return;
        }
        const operationId = crypto.randomUUID();
        activeSimulationId = operationId;
        if (simulationTimeout !== null) window.clearTimeout(simulationTimeout);
        simulationTimeout = window.setTimeout(() => {
            if (activeSimulationId !== operationId) return;
            activeSimulationId = null;
            simulationTimeout = null;
            simulationPending = false;
            simulationResult = {
                operationId,
                success: false,
                message: '模拟操作响应超时，请确认当前页面或 Worker 仍在运行',
            };
        }, 6000);
        simulationPending = true;
        simulationResult = null;
        send({
            type: 'simulate',
            operationId,
            targetId: selectedConnectionData.targetId,
            requestId: selectedConnectionData.requestId,
            socketUrl: selectedConnectionData.url,
            ...input,
        });
    };
    const sidePanelOpen = $derived(simulationOpen || Boolean(selectedFrame));
    const updateScanInterval = (intervalMs: number): void => {
        scanIntervalMs = intervalMs;
        void savePreference('scan-interval', String(intervalMs));
        send({ type: 'set-scan-interval', intervalMs });
    };
    let workspaceWidth = $state(0);
    const percent = (px: number) => (px * 100) / (workspaceWidth - (sidePanelOpen ? 2 : 1));
</script>

<div class="inspector-shell">
    <InspectorHeader
        {language}
        {locale}
        {colorMode}
        {dark}
        heartbeatMessages={heartbeatMessagesText}
        {hideHeartbeat}
        preference={themePreference}
        {scanIntervalMs}
        {season}
        scanning={runtime.scanning}
        {showMetadata}
        onColorModeChange={chooseColorMode}
        onHeartbeatMessagesChange={(heartbeatMessages) => (displaySettings = { ...displaySettings, heartbeatMessages })}
        onHideHeartbeatChange={(hideHeartbeat) => (displaySettings = { ...displaySettings, hideHeartbeat })}
        onMetadataChange={(showMetadata) => (displaySettings = { ...displaySettings, showMetadata })}
        onScanIntervalChange={updateScanInterval}
        onThemeChange={chooseTheme}
        onRescan={() => send({ type: 'rescan' })}
    />
    <div class="workspace-frame" bind:clientWidth={workspaceWidth}>
        {#if workspaceWidth}{#key sidePanelOpen}
                <Resizable.PaneGroup class="workspace" direction="horizontal">
                    <Resizable.Pane defaultSize={percent(300)} maxSize={percent(420)} minSize={percent(250)}>
                        <ConnectionSidebar
                            {connections}
                            domains={connectionDomains}
                            {filteredConnections}
                            filters={connectionFilters}
                            group={connectionGroup}
                            sort={connectionSort}
                            {paused}
                            {selectedConnection}
                            {totalFrames}
                            onFiltersChange={(value) => (connectionFilters = value)}
                            onGroupChange={(value) => (connectionGroup = value)}
                            onSortChange={(value) => (connectionSort = value)}
                            onSelect={selectConnection}
                            onToggleAll={() => send({ type: 'set-all-connections-paused', paused: !paused })}
                            onToggleConnection={(connection) =>
                                send({
                                    type: 'set-connection-paused',
                                    targetId: connection.targetId,
                                    requestId: connection.requestId,
                                    paused: !connection.capturePaused,
                                })}
                        />
                    </Resizable.Pane>
                    <Resizable.Handle class="panel-resizer" />
                    <Resizable.Pane minSize={percent(420)}>
                        <main class="messages-panel">
                            <FrameToolbar
                                {activeFilter}
                                {captureError}
                                disconnected={runtime.disconnected}
                                {followLatest}
                                {selectedConnection}
                                {selectedConnectionData}
                                selectedFrameCount={selectedFrames.length}
                                {storageError}
                                onClear={clearSelectedConnection}
                                onExport={exportFrames}
                                matchingFrameCount={visibleFrames.length}
                                onResetFilter={() => {
                                    if (selectedConnection)
                                        filters = { ...filters, [selectedConnection]: DEFAULT_FILTER };
                                }}
                                onFilterChange={updateFilter}
                                onFollowLatestChange={(value) => (followLatest = value)}
                                onOpenSimulator={openSimulator}
                            />
                            {#key selectedConnection}<VirtualizedFrameTable
                                    bind:this={frameNavigation}
                                    hasCapturedFrames={selectedFrames.length > 0}
                                    frames={visibleFrames}
                                    {followLatest}
                                    {selectedConnection}
                                    {selectedFrameId}
                                    {sortOrder}
                                    onSelect={selectFrame}
                                    onSort={toggleSort}
                                />{/key}
                        </main>
                    </Resizable.Pane>
                    {#if sidePanelOpen}<Resizable.Handle class="panel-resizer" />{/if}
                    {#if sidePanelOpen}<Resizable.Pane
                            defaultSize={percent(380)}
                            maxSize={percent(560)}
                            minSize={percent(300)}
                        >
                            {#if simulationOpen && selectedConnectionData}{#key simulationSessionId}<SimulationPanel
                                        connection={selectedConnectionData}
                                        initialDraft={simulationDrafts.get(selectedConnectionData.key)}
                                        onDraftChange={(draft) =>
                                            simulationDrafts.set(selectedConnectionData!.key, draft)}
                                        pending={simulationPending}
                                        result={simulationResult}
                                        onClose={closeSimulator}
                                        onExecute={executeSimulation}
                                    />{/key}{:else if selectedFrame}<FrameDetail
                                    {copied}
                                    connection={selectedConnectionData}
                                    {formattedPayload}
                                    frame={selectedFrame}
                                    {showMetadata}
                                    bind:closeButton={detailClose}
                                    onClose={() => {
                                        returnToFrame = selectedFrame!.id;
                                        selectedFrameId = null;
                                    }}
                                    onCopy={copyPayload}
                                />{/if}
                        </Resizable.Pane>{/if}
                </Resizable.PaneGroup>{/key}{/if}
    </div>
</div>
