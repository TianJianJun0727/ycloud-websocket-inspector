import { browser } from 'wxt/browser';

import type { ConnectionRecord, FrameRecord, InspectorCommand, InspectorMessage } from '../../types/capture';
import { buildFrameRecord } from '../frame-utils';
import { firefoxRealm, pollFirefoxRealm, type RealmBatch, type RealmEvent, type Simulate } from './realm';
import { monitorFirefoxWorkers, type FirefoxSite } from './worker-filter';

function validEvent(event: RealmEvent, origin: string) {
    if (!event || typeof event !== 'object') return false;
    if (
        !['created', 'opened', 'error', 'closed', 'sent', 'received'].includes(event.kind) ||
        !['page', 'worker', 'shared_worker'].includes(event.targetType)
    )
        return false;
    if (
        typeof event.targetId !== 'string' ||
        event.targetId.length > 100 ||
        typeof event.requestId !== 'string' ||
        event.requestId.length > 100
    )
        return false;
    if (
        typeof event.payload !== 'string' ||
        event.payload.length > 1048576 ||
        !Number.isSafeInteger(event.bytes) ||
        event.bytes < 0 ||
        !Number.isFinite(event.at)
    )
        return false;
    try {
        return new URL(event.targetUrl).origin === origin && ['ws:', 'wss:'].includes(new URL(event.url).protocol);
    } catch {
        return false;
    }
}

function startCapture(port: chrome.runtime.Port, site: FirefoxSite, forgetSite: () => void) {
    const connections = new Map<string, ConnectionRecord>();
    const pending = new Map<string, ReturnType<typeof setTimeout>>();
    const post = (m: InspectorMessage) => port.postMessage(m);
    const endFilter = monitorFirefoxWorkers(site);
    const limits = { maxFrameCount: 10000, maxFramesPerConnection: 10000, maxTotalBytes: 32 * 1024 * 1024 };
    let retained: { id: number; key: string; bytes: number }[] = [];
    let retainedBytes = 0,
        nextId = 1,
        ended = false,
        busy = false,
        paused = false,
        dirty = false;
    let lastDocument: string | undefined;
    let notice = '';
    const status = () =>
        post({
            type: 'status',
            connections: [...connections.values()],
            limits,
            scanning: false,
            diagnostics: notice
                ? [
                      {
                          id: 'firefox',
                          level: 'warning',
                          message: notice,
                          targetId: '',
                          source: 'capture',
                          timestamp: Date.now(),
                          expiresAt: null,
                      },
                  ]
                : [],
        });
    const apply = (batch: RealmBatch) => {
        if (lastDocument && batch.targetId !== lastDocument) {
            // The first poll in a new document may already contain its first socket.
            // The previous document ended by then, even when the poll arrives later.
            const boundary = batch.events.reduce(
                (time, event) =>
                    validEvent(event, site.origin) && event.targetType === 'page' && event.targetId === batch.targetId
                        ? Math.min(time, event.at)
                        : time,
                Date.now(),
            );
            for (const c of connections.values())
                if (c.targetType !== 'shared_worker' && c.status !== 'closed') {
                    c.status = 'closed';
                    c.closedAt = Math.max(c.createdAt ?? boundary, boundary);
                    dirty = true;
                }
        }
        lastDocument = batch.targetId;
        const frames: FrameRecord[] = [],
            evictedFrameIds: number[] = [];
        for (const e of batch.events) {
            if (!validEvent(e, site.origin)) continue;
            const key = e.targetId + '::' + e.requestId;
            let c = connections.get(key);
            if (!c) {
                c = {
                    key,
                    tabId: e.targetType === 'shared_worker' ? undefined : site.tabId,
                    targetId: e.targetId,
                    targetType: e.targetType,
                    targetTitle: e.targetUrl,
                    targetUrl: e.targetUrl,
                    requestId: e.requestId,
                    url: e.url,
                    createdAt: e.at,
                    status: e.kind === 'created' ? 'connecting' : 'open',
                    capturePaused: paused,
                    frameCount: 0,
                };
                connections.set(key, c);
                dirty = true;
            }
            if (e.kind === 'error') {
                c.hadError = true;
                dirty = true;
                continue;
            }
            if (e.kind === 'closed') {
                c.status = 'closed';
                c.closedAt = e.at;
                dirty = true;
                continue;
            }
            if (e.kind === 'created') continue;
            if (c.status === 'connecting') {
                c.status = 'open';
                dirty = true;
            }
            if (e.kind === 'opened' || c.capturePaused) continue;
            const frame = buildFrameRecord({
                id: nextId++,
                direction: e.kind,
                params: {
                    requestId: e.requestId,
                    timestamp: e.at / 1000,
                    response: { opcode: 1, payloadData: e.payload },
                },
                socketUrl: e.url,
                targetId: e.targetId,
                targetType: e.targetType,
                targetUrl: e.targetUrl,
                receivedAt: e.at,
            });
            frame.connectionKey = key;
            frame.captureSource = 'runtime';
            frame.simulation = e.simulation;
            frame.payloadBytes = e.bytes;
            frame.truncated = e.bytes > frame.retainedPayloadBytes;
            c.frameCount = (c.frameCount || 0) + 1;
            dirty = true;
            frames.push(frame);
            retained.push({ id: frame.id, key, bytes: frame.retainedPayloadBytes });
            retainedBytes += frame.retainedPayloadBytes;
            while (retained.length > limits.maxFrameCount || retainedBytes > limits.maxTotalBytes) {
                const old = retained.shift()!;
                retainedBytes -= old.bytes;
                evictedFrameIds.push(old.id);
                const connection = connections.get(old.key);
                if (connection) connection.frameCount = Math.max(0, (connection.frameCount || 0) - 1);
            }
        }
        if (frames.length) post({ type: 'frame-batch', frames, evictedFrameIds, limits });
        for (const result of batch.results) {
            const timer = pending.get(result?.operationId);
            if (!timer || typeof result.success !== 'boolean' || typeof result.message !== 'string') continue;
            clearTimeout(timer);
            pending.delete(result.operationId);
            post({ type: 'simulation-result', simulationResult: result });
        }
        if (batch.dropped) {
            notice = 'Capture buffer full. Some messages were dropped.';
            dirty = true;
        }
        if (dirty && connections.size > 1024) {
            for (const [key, c] of connections) {
                if (connections.size <= 1024) break;
                if (c.status === 'closed' && !c.frameCount) connections.delete(key);
            }
        }
        if (dirty) {
            dirty = false;
            status();
        }
    };
    const installPageBridge = () =>
        browser.scripting.executeScript({
            target: { tabId: site.tabId },
            world: 'MAIN',
            injectImmediately: true,
            func: firefoxRealm,
            args: [site.origin, site.key, site.publicKey, 'page', 'install'],
        });
    const execute = async (op: 'poll' | 'stop', c?: Simulate) => {
        let signed;
        if (c) {
            const expires = Date.now() + 4000;
            const proof = await crypto.subtle.sign(
                { name: 'ECDSA', hash: 'SHA-256' },
                site.signingKey,
                new TextEncoder().encode(JSON.stringify([c, expires])),
            );
            signed = { command: c, expires, signature: [...new Uint8Array(proof)] };
        }
        const target = { tabId: site.tabId };
        const [pollResult] = await browser.scripting.executeScript({
            target,
            world: 'MAIN',
            func: pollFirefoxRealm,
            args: signed ? [site.origin, site.key, op, signed] : [site.origin, site.key, op],
        });
        if (ended) return;
        let batch = pollResult?.result;
        if (!batch) {
            const [installed] = await installPageBridge();
            if (ended) return;
            batch = installed?.result;
        }
        if (!batch || !Array.isArray(batch.events) || !Array.isArray(batch.results))
            throw Error('No capture bridge in the selected document.');
        if (notice) {
            notice = '';
            dirty = true;
        }
        apply(batch);
    };
    const queue: Simulate[] = [];
    const reportCaptureError = (error: unknown) => {
        const message = String(error);
        if (!ended && notice !== message) {
            notice = message;
            status();
        }
    };
    const poll = async () => {
        if (busy || ended) return;
        busy = true;
        try {
            await execute('poll', queue.shift());
        } catch (error) {
            reportCaptureError(error);
        } finally {
            busy = false;
        }
    };
    const timer = setInterval(() => void poll(), 300);
    port.onMessage.addListener((c: InspectorCommand) => {
        if (c.type === 'simulate') {
            const k = c.targetId + '::' + c.requestId;
            if (connections.get(k)?.status !== 'open' || connections.get(k)?.url !== c.socketUrl) {
                post({
                    type: 'simulation-result',
                    simulationResult: {
                        operationId: c.operationId,
                        success: false,
                        message: 'WebSocket is no longer open',
                    },
                });
                return;
            }
            pending.set(
                c.operationId,
                setTimeout(() => {
                    pending.delete(c.operationId);
                    post({
                        type: 'simulation-result',
                        simulationResult: {
                            operationId: c.operationId,
                            success: false,
                            message: 'The target did not acknowledge the operation.',
                        },
                    });
                }, 4000),
            );
            queue.push(c);
            void poll();
        } else if (c.type === 'set-all-connections-paused' || c.type === 'set-connection-paused') {
            if (c.type === 'set-all-connections-paused') paused = c.paused;
            for (const item of connections.values())
                if (c.type === 'set-all-connections-paused' || item.key === c.targetId + '::' + c.requestId)
                    item.capturePaused = c.paused;
            status();
        } else if (c.type === 'clear' || c.type === 'clear-connection') {
            const key = c.type === 'clear-connection' ? c.targetId + '::' + c.requestId : undefined;
            retained = retained.filter((item) => {
                if (key && item.key !== key) return true;
                retainedBytes -= item.bytes;
                return false;
            });
            for (const item of connections.values()) if (!key || key === item.key) item.frameCount = 0;
            post({ type: key ? 'connection-cleared' : 'cleared', connectionKey: key });
            status();
        } else if (c.type === 'rescan') void poll();
    });
    const sourceClosed = (id: number) => {
        if (id === site.tabId) {
            forgetSite();
            cleanup();
            port.disconnect();
        }
    };
    const sourceNavigated = (id: number, change: chrome.tabs.OnUpdatedInfo, tab: chrome.tabs.Tab) => {
        if (id !== site.tabId) return;
        if ((change.url || change.status === 'complete') && (!tab.url || new URL(tab.url).origin !== site.origin)) {
            sourceClosed(id);
        } else if (change.status === 'loading') {
            // Install during navigation, before a module creates its first socket.
            // A superseded document may disappear. The normal poll verifies the current document.
            void installPageBridge().catch(reportCaptureError);
        }
    };
    browser.tabs.onUpdated.addListener(sourceNavigated);
    browser.tabs.onRemoved.addListener(sourceClosed);
    const cleanup = () => {
        if (ended) return;
        browser.tabs.onRemoved.removeListener(sourceClosed);
        browser.tabs.onUpdated.removeListener(sourceNavigated);
        ended = true;
        clearInterval(timer);
        endFilter();
        for (const t of pending.values()) clearTimeout(t);
        void execute('stop').catch(() => {
            /* The inspected document may have closed. */
        });
    };
    port.onDisconnect.addListener(cleanup);
    post({ type: 'state', connections: [], frames: [], limits, scanning: false });
    void poll();
}

export function startFirefoxBackground() {
    const sessions = new Map<number, FirefoxSite>();
    browser.action.onClicked.addListener(async (tab) => {
        if (!tab.id || !tab.url || !/^https?:\/\//.test(tab.url)) return;
        const url = new URL(tab.url);
        const permission = { origins: [url.protocol + '//' + url.hostname + '/*'] };
        if (!(await browser.permissions.request(permission))) return;
        for (const [id, site] of sessions) {
            if (site.origin === url.origin) {
                await browser.tabs.update(id, { active: true });
                return;
            }
        }
        const inspector = await browser.tabs.create({ url: 'about:blank' });
        if (!inspector.id) return;
        const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
        sessions.set(inspector.id, {
            tabId: tab.id,
            origin: url.origin,
            key: crypto.randomUUID(),
            signingKey: keys.privateKey,
            publicKey: await crypto.subtle.exportKey('jwk', keys.publicKey),
        });
        await browser.tabs.update(inspector.id, { url: browser.runtime.getURL('/inspector.html') });
    });
    browser.tabs.onRemoved.addListener((id) => {
        sessions.delete(id);
        for (const [inspector, site] of sessions) if (site.tabId === id) sessions.delete(inspector);
    });
    browser.runtime.onConnect.addListener((port) => {
        if (
            port.name !== 'shared-worker-ws-inspector' ||
            port.sender?.url !== browser.runtime.getURL('/inspector.html')
        )
            return;
        const inspectorId = port.sender.tab?.id ?? -1;
        const site = sessions.get(inspectorId);
        if (site) startCapture(port, { ...site, key: crypto.randomUUID() }, () => sessions.delete(inspectorId));
        else port.disconnect();
    });
}
