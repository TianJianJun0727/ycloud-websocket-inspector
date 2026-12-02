import type { DiscoveredSocket } from '../types/capture';

type RuntimeFrameBinding = (payload: string) => void;
type RuntimeSocketEvent = 'created' | 'opened' | 'received' | 'sent' | 'closed';

interface RuntimeSocketState {
    ids: WeakMap<WebSocket, string>;
    sockets: Map<string, WeakRef<WebSocket>>;
    watched: WeakSet<WebSocket>;
    simulationDepth: number;
    nextId: number;
    sendPatched?: boolean;
    track?: (socket: WebSocket) => string;
    emit?: (socket: WebSocket, direction: RuntimeSocketEvent, data?: unknown) => void;
    watch?: (socket: WebSocket) => void;
    stopCapture?: () => void;
}

/** 由 CDP 在目标上下文执行。函数体只依赖目标上下文里的对象。 */
export function inspectRuntimeSockets(
    this: WebSocket[],
    idPrefix: string,
    bindingName: string,
    captureFrames: boolean,
): DiscoveredSocket[] {
    const scope = globalThis as typeof globalThis & {
        __ycloudWebSocketInspectorState?: RuntimeSocketState;
        __ycloudWebSocketInspectorSockets?: WebSocket[];
        [key: string]: unknown;
    };
    const state: RuntimeSocketState = (scope.__ycloudWebSocketInspectorState ??= {
        ids: new WeakMap(),
        sockets: new Map(),
        watched: new WeakSet(),
        simulationDepth: 0,
        nextId: 1,
    });

    // 重新附加仍存活的旧上下文时，释放旧版留下的强引用。
    if (!state.track) {
        delete scope.__ycloudWebSocketInspectorSockets;
        state.ids = new WeakMap();
        state.sockets = new Map();
        const sockets = state.sockets;
        const contextPrefix = idPrefix + ':' + Math.random().toString(36).slice(2);
        const collected = new FinalizationRegistry<string>((id) => sockets.delete(id));
        state.track = (socket) => {
            let id = state.ids.get(socket);
            if (!id) {
                id = contextPrefix + ':' + state.nextId++;
                state.ids.set(socket, id);
                collected.register(socket, id);
            }
            if (!sockets.has(id)) {
                sockets.set(id, new WeakRef(socket));
            }
            return id;
        };
    }
    const track = state.track;

    if (bindingName && typeof scope[bindingName] === 'function' && !state.stopCapture) {
        const constructor = WebSocket;
        const prototype = constructor.prototype;
        const originalSend = prototype.send;
        const observed = new WeakSet<WebSocket>();
        state.emit = (socket, direction, data) => {
            if (!state.stopCapture || state.simulationDepth > 0) return;
            try {
                if ((direction === 'received' || direction === 'sent') && typeof data !== 'string') return;
                const runtimeId =
                    direction === 'closed' || socket.readyState >= constructor.CLOSING
                        ? state.ids.get(socket)
                        : track(socket);
                if (!runtimeId) return;
                const notify = scope[bindingName] as RuntimeFrameBinding | undefined;
                notify?.(
                    JSON.stringify({
                        runtimeId,
                        url: socket.url,
                        direction,
                        payloadData: data,
                        timestamp: Date.now(),
                    }),
                );
            } catch {
                // 调试绑定失效时，业务收发仍照常进行。
            }
        };
        const open = function (this: WebSocket) {
            state.emit?.(this, 'opened');
        };
        const receive = function (this: WebSocket, event: MessageEvent) {
            state.emit?.(this, 'received', event.data);
        };
        const unwatch = (socket: WebSocket) => {
            if (!observed.delete(socket)) return;
            socket.removeEventListener('open', open);
            socket.removeEventListener('message', receive);
            socket.removeEventListener('close', close);
            state.watched.delete(socket);
        };
        const close = function (this: WebSocket) {
            if (this.readyState !== constructor.CLOSED) return;
            const id = state.ids.get(this);
            if (id) state.sockets.delete(id);
            unwatch(this);
            state.emit?.(this, 'closed');
        };
        const watch = (socket: WebSocket) => {
            track(socket);
            if (state.watched.has(socket)) return;
            socket.addEventListener('open', open, { once: true });
            socket.addEventListener('message', receive);
            socket.addEventListener('close', close);
            observed.add(socket);
            state.watched.add(socket);
        };
        if (captureFrames) state.watch = watch;
        const watchedConstructor = new Proxy(constructor, {
            construct(target, args, newTarget) {
                const socket = Reflect.construct(target, args, newTarget) as WebSocket;
                if (state.stopCapture !== stop) return socket;
                try {
                    state.emit?.(socket, 'created');
                    if (captureFrames) watch(socket);
                } catch {
                    // 监听失败时也要按原样返回创建好的连接。
                }
                return socket;
            },
        });
        const send: WebSocket['send'] = function (this: WebSocket, data) {
            originalSend.call(this, data);
            state.emit?.(this, 'sent', data);
        };
        // 旧版已经包装过 send 时，原包装会调用同一个 state.emit。
        if (captureFrames && !state.sendPatched) prototype.send = send;
        scope.WebSocket = watchedConstructor;
        const stop = () => {
            if (scope.WebSocket === watchedConstructor) scope.WebSocket = constructor;
            if (prototype.send === send) prototype.send = originalSend;
            state.watch = undefined;
            state.stopCapture = undefined;
            for (const ref of state.sockets.values()) {
                const socket = ref.deref();
                if (socket) unwatch(socket);
            }
            state.sockets.clear();
        };
        state.stopCapture = stop;
    }

    return this.filter((socket) => socket.readyState < WebSocket.CLOSING).map((socket) => {
        const runtimeId = track(socket);
        if (bindingName) state.watch?.(socket);
        return { url: socket.url, readyState: socket.readyState, protocol: socket.protocol, runtimeId };
    });
}
