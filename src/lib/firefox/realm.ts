import type { InspectorCommand, SimulationResult, WebSocketTargetType } from '../../types/capture';

export type Simulate = Extract<InspectorCommand, { type: 'simulate' }>;
export interface SignedSimulation {
    command: Simulate;
    expires: number;
    signature: number[];
}
export interface RealmEvent {
    targetId: string;
    targetType: WebSocketTargetType;
    targetUrl: string;
    requestId: string;
    url: string;
    at: number;
    kind: 'created' | 'opened' | 'error' | 'closed' | 'sent' | 'received';
    payload: string;
    bytes: number;
    simulation?: 'send' | 'receive' | 'system';
}
export interface RealmBatch {
    targetId: string;
    events: RealmEvent[];
    results: SimulationResult[];
    dropped: number;
}

type Bridge = (action: 'poll' | 'stop' | 'install', command?: SignedSimulation) => RealmBatch | null;

// Most polls only call the existing bridge. Send the installation function once per document.
export function pollFirefoxRealm(origin: string, key: string, op: 'poll' | 'stop', command?: SignedSimulation) {
    if (location.origin !== origin) return null;
    const bridge = (globalThis as typeof globalThis & Record<string, Bridge | undefined>)[key];
    return bridge ? bridge(op, command) : null;
}

// Runs in the selected site's JS realm. Keep the function self-contained for scripting.executeScript.
export function firefoxRealm(
    origin: string,
    key: string,
    publicKey: JsonWebKey,
    type: WebSocketTargetType,
    action: 'poll' | 'stop' | 'install',
    command?: SignedSimulation,
): RealmBatch | null {
    if (location.origin !== origin) return null;
    const scope = globalThis as typeof globalThis & Record<string, Bridge | undefined>;
    if (scope[key]) return scope[key]!(action, command);
    if (action === 'stop') return null;
    const makeId = () =>
        Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, '0')).join('');
    const targetId = makeId();
    const targetUrl = location.href;
    const channel = new BroadcastChannel(key);
    const original = WebSocket;
    const nativeSend = original.prototype.send;
    const ids = new WeakMap<WebSocket, string>();
    const sockets = new Map<string, WeakRef<WebSocket>>();
    const collected = new FinalizationRegistry<string>((id) => sockets.delete(id));
    const events: RealmEvent[] = [];
    const results: SimulationResult[] = [];
    const verified = new Map<string, number>();
    const verifier = globalThis.crypto.subtle?.importKey(
        'jwk',
        publicKey,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify'],
    );
    async function accept(envelope: SignedSimulation) {
        const c = envelope?.command;
        if (
            !c ||
            c.targetId !== targetId ||
            !verifier ||
            !Array.isArray(envelope.signature) ||
            envelope.signature.length !== 64
        )
            return;
        const valid = await crypto.subtle.verify(
            { name: 'ECDSA', hash: 'SHA-256' },
            await verifier,
            new Uint8Array(envelope.signature),
            new TextEncoder().encode(JSON.stringify([c, envelope.expires])),
        );
        const now = Date.now();
        if (!valid || now > envelope.expires || verified.has(c.operationId) || !scope[key]) return;
        for (const [id, expiry] of verified) if (expiry < now) verified.delete(id);
        verified.set(c.operationId, envelope.expires);
        run(c);
    }
    let queuedChars = 0;
    let dropped = 0;
    let active = true;
    let lastPoll = Date.now();
    let simulated: RealmEvent['simulation'];
    const enqueue = (event: RealmEvent) => {
        if (events.length >= 1024 || queuedChars + event.payload.length > 2097152) {
            dropped++;
            return;
        }
        events.push(event);
        queuedChars += event.payload.length;
    };
    const publish = (ws: WebSocket, kind: RealmEvent['kind'], data = '') => {
        if (!active) return;
        const requestId = ids.get(ws);
        if (!requestId) return;
        const event: RealmEvent = {
            targetId,
            targetType: type,
            targetUrl,
            requestId,
            url: ws.url,
            at: Date.now(),
            kind,
            payload: data.slice(0, 1048576),
            bytes: new TextEncoder().encode(data).length,
            simulation: simulated,
        };
        enqueue(event);
    };
    function opened(this: WebSocket) {
        publish(this, 'opened');
    }
    function received(this: WebSocket, e: MessageEvent) {
        if (typeof e.data === 'string') publish(this, 'received', e.data);
    }
    function errored(this: WebSocket, event: Event) {
        if (event.isTrusted) publish(this, 'error');
    }
    function unwatch(ws: WebSocket) {
        ws.removeEventListener('error', errored);
        ws.removeEventListener('open', opened);
        ws.removeEventListener('message', received);
        ws.removeEventListener('close', closed);
    }
    function closed(this: WebSocket) {
        if (this.readyState !== original.CLOSED) return;
        publish(this, 'closed');
        sockets.delete(ids.get(this)!);
        unwatch(this);
    }
    const wrapper = new Proxy(original, {
        construct(target, args, newTarget) {
            const ws = Reflect.construct(target, args, newTarget) as WebSocket;
            if (!active) return ws;
            const id = makeId();
            ids.set(ws, id);
            sockets.set(id, new WeakRef(ws));
            collected.register(ws, id);
            ws.addEventListener('error', errored);
            ws.addEventListener('open', opened);
            ws.addEventListener('message', received);
            ws.addEventListener('close', closed);
            publish(ws, 'created');
            return ws;
        },
    });
    function send(this: WebSocket, data: Parameters<WebSocket['send']>[0]) {
        nativeSend.call(this, data);
        if (typeof data === 'string') publish(this, 'sent', data);
    }
    function run(c: Simulate) {
        const ws = sockets.get(c.requestId)?.deref();
        const result = { operationId: c.operationId, success: false, message: '' };
        try {
            if (!ws || ws.url !== c.socketUrl || ws.readyState !== original.OPEN)
                throw Error('WebSocket is no longer open');
            if (new TextEncoder().encode(c.payload).length > 1048576) throw Error('Payload exceeds 1 MiB');
            simulated = c.action === 'send' ? 'send' : c.action === 'receive' ? 'receive' : 'system';
            const code = c.closeCode ?? 1000,
                reason = c.closeReason ?? '';
            switch (c.action) {
                case 'send':
                    ws.send(c.payload);
                    break;
                case 'receive':
                    ws.dispatchEvent(new MessageEvent('message', { data: c.payload, origin: new URL(ws.url).origin }));
                    break;
                case 'client-close':
                    ws.close(code, reason);
                    break;
                case 'server-close':
                    ws.dispatchEvent(new CloseEvent('close', { code, reason, wasClean: code === 1000 }));
                    break;
                case 'server-error':
                case 'client-error':
                    ws.dispatchEvent(new ErrorEvent('error', { message: c.payload }));
                    break;
                default:
                    throw Error('Unsupported action');
            }
            if (simulated === 'system') publish(ws, 'received', c.action);
            result.success = true;
            result.message = 'OK';
        } catch (e) {
            result.message = String(e);
        } finally {
            simulated = undefined;
        }
        if (type === 'page') results.push(result);
        else channel.postMessage({ result });
    }
    const timer = setInterval(() => {
        if (Date.now() - lastPoll > 30000) stop();
    }, 10000);
    function stop() {
        active = false;
        clearInterval(timer);
        if (type === 'page') channel.postMessage({ stop: true });
        channel.close();
        if (scope.WebSocket === wrapper) scope.WebSocket = original;
        if (original.prototype.send === send) original.prototype.send = nativeSend;
        for (const ref of sockets.values()) {
            const ws = ref.deref();
            if (ws) unwatch(ws);
        }
        sockets.clear();
        delete scope[key];
    }
    channel.onmessage = ({ data }) => {
        if (!data || typeof data !== 'object') return;
        if (type === 'page') {
            if (Array.isArray(data.events)) {
                for (const e of data.events.slice(0, 1024)) if (e && typeof e.payload === 'string') enqueue(e);
                if (Number.isSafeInteger(data.dropped) && data.dropped > 0) dropped += data.dropped;
            } else if (data.result && results.length < 128) results.push(data.result);
        } else if (data.stop) stop();
        else if (data.ping) {
            lastPoll = Date.now();
            if (events.length || dropped) channel.postMessage({ events: events.splice(0), dropped });
            queuedChars = 0;
            dropped = 0;
        } else if (data.signed?.command?.targetId === targetId) void accept(data.signed);
    };
    original.prototype.send = send;
    scope.WebSocket = wrapper;
    const bridge: Bridge = (op, c) => {
        if (op === 'stop') {
            stop();
            return null;
        }
        if (type !== 'page') return null;
        if (op === 'install') return { targetId, events: [], results: [], dropped: 0 };
        lastPoll = Date.now();
        channel.postMessage({ ping: true });
        if (c && !verifier)
            results.push({
                operationId: c.command.operationId,
                success: false,
                message: 'Simulation requires HTTPS or localhost.',
            });
        else if (c?.command.targetId === targetId) void accept(c);
        else if (c) channel.postMessage({ signed: c });
        const batch = { targetId, events: events.splice(0), results: results.splice(0), dropped };
        queuedChars = 0;
        dropped = 0;
        return batch;
    };
    Object.defineProperty(scope, key, { value: bridge, configurable: true });
    return bridge(action, command);
}
