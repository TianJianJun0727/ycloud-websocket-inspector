import { describe, expect, test } from 'bun:test';
import { runInNewContext } from 'node:vm';

import { inspectRuntimeSockets } from '../src/lib/socket-runtime.ts';

const createScope = () =>
    runInNewContext(
        `(() => {
        class WebSocket extends EventTarget {
            static CONNECTING = 0;
            static OPEN = 1;
            static CLOSING = 2;
            static CLOSED = 3;
            protocol = '';
            readyState = WebSocket.OPEN;
            constructor(url) {
                super();
                this.url = url;
            }
            send(data) { this.lastSent = data; }
            close() {
                this.readyState = WebSocket.CLOSED;
                this.dispatchEvent(new Event('close'));
            }
        }
        globalThis.WebSocket = WebSocket;
        globalThis.inspect = ${inspectRuntimeSockets.toString()};
        return globalThis;
    })()`,
        { EventTarget, Event },
    );

describe('WebSocket runtime discovery', () => {
    test('drops legacy strong references and only indexes active connections', () => {
        const scope = createScope();
        const active = new scope.WebSocket('wss://example.test/active');
        const closed = new scope.WebSocket('wss://example.test/closed');
        closed.close();
        scope.__ycloudWebSocketInspectorSockets = [closed];
        scope.__ycloudWebSocketInspectorState = {
            ids: new WeakMap(),
            sockets: new Map([['old', closed]]),
            watched: new WeakSet(),
            simulationDepth: 0,
            nextId: 1,
        };

        const [discovered] = scope.inspect.call([active, closed], 'page', '');
        const references = scope.__ycloudWebSocketInspectorState.sockets;
        expect(scope.__ycloudWebSocketInspectorSockets).toBeUndefined();
        expect([...references.keys()]).toEqual([discovered.runtimeId]);
        expect(references.get(discovered.runtimeId).deref()).toBe(active);
        expect(scope.inspect.call([active], 'new-scan', '')[0].runtimeId).toBe(discovered.runtimeId);
    });

    test('watches new Worker connections without a rescan and releases them on real close', () => {
        const scope = createScope();
        const OriginalWebSocket = scope.WebSocket;
        const originalSend = OriginalWebSocket.prototype.send;
        const events = [];
        scope.captureFrame = (payload) => events.push(JSON.parse(payload));
        expect(scope.inspect.call([], 'worker', 'captureFrame', true)).toEqual([]);

        const socket = new scope.WebSocket('wss://example.test/worker');
        expect(socket).toBeInstanceOf(OriginalWebSocket);
        const serverFrame = new Event('message');
        serverFrame.data = 'first server frame';
        socket.dispatchEvent(serverFrame);
        socket.send('client frame');
        socket.dispatchEvent(new Event('close'));

        const state = scope.__ycloudWebSocketInspectorState;
        expect(socket.lastSent).toBe('client frame');
        expect(events.map(({ direction, payloadData }) => [direction, payloadData])).toEqual([
            ['created', undefined],
            ['received', 'first server frame'],
            ['sent', 'client frame'],
        ]);
        expect(state.sockets.get(events[0].runtimeId).deref()).toBe(socket);

        socket.close();
        expect(events.at(-1).direction).toBe('closed');
        expect(state.sockets.size).toBe(0);

        state.stopCapture();
        expect(scope.WebSocket).toBe(OriginalWebSocket);
        expect(scope.WebSocket.prototype.send).toBe(originalSend);
    });

    test('registers same-URL page connections in construction order without wrapping send', () => {
        const scope = createScope();
        const OriginalWebSocket = scope.WebSocket;
        const originalSend = OriginalWebSocket.prototype.send;
        const events = [];
        scope.trackConnection = (payload) => events.push(JSON.parse(payload));
        scope.inspect.call([], 'page', 'trackConnection', false);

        const url = 'wss://example.test/shared-url';
        const first = new scope.WebSocket(url);
        const second = new scope.WebSocket(url);
        first.send('page frame');
        const state = scope.__ycloudWebSocketInspectorState;
        expect(events.map(({ direction }) => direction)).toEqual(['created', 'created']);
        expect(state.sockets.get(events[0].runtimeId).deref()).toBe(first);
        expect(state.sockets.get(events[1].runtimeId).deref()).toBe(second);
        expect(scope.WebSocket.prototype.send).toBe(originalSend);

        const observedConstructor = scope.WebSocket;
        state.stopCapture();
        expect(scope.WebSocket).toBe(OriginalWebSocket);
        expect(new observedConstructor(url)).toBeInstanceOf(OriginalWebSocket);
        expect(events).toHaveLength(2);
        expect(state.sockets.size).toBe(0);
    });
});
