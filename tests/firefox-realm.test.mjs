import { expect, test } from 'bun:test';
import { runInNewContext } from 'node:vm';

import { firefoxRealm } from '../src/lib/firefox/realm.ts';

test('same-URL sockets, signed actions and teardown stay isolated to one capture session', async () => {
    class Socket extends EventTarget {
        static OPEN = 1;
        static CLOSED = 3;
        readyState = 1;
        url = 'wss://fixture.test/echo';
        sent = [];
        send(text) {
            this.sent.push(text);
        }
    }
    const origin = 'https://fixture.test';
    const scope = {
        crypto,
        location: new URL(origin),
        WebSocket: Socket,
        BroadcastChannel,
        TextEncoder,
        WeakRef,
        FinalizationRegistry,
        setInterval,
        clearInterval,
    };
    const install = runInNewContext('(' + firefoxRealm.toString() + ')', scope);
    const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    const key = crypto.randomUUID();
    const publicKey = await crypto.subtle.exportKey('jwk', keys.publicKey);
    const invoke = (op, command) => install(origin, key, publicKey, 'page', op, command);
    const nativeSend = Socket.prototype.send;
    try {
        invoke('install');
        const a = new scope.WebSocket(),
            b = new scope.WebSocket();
        // A navigation notification can race the polling fallback on the same document.
        expect(invoke('install').events).toEqual([]);
        const { events } = invoke('poll');
        expect(events).toHaveLength(2);
        expect(events[0].requestId).not.toEqual(events[1].requestId);
        const command = {
            type: 'simulate',
            operationId: crypto.randomUUID(),
            action: 'send',
            targetId: events[1].targetId,
            requestId: events[1].requestId,
            socketUrl: b.url,
            payload: 'fixture',
        };
        const expires = Date.now() + 4000;
        const signature = await crypto.subtle.sign(
            { name: 'ECDSA', hash: 'SHA-256' },
            keys.privateKey,
            new TextEncoder().encode(JSON.stringify([command, expires])),
        );
        const signed = { command, expires, signature: [...new Uint8Array(signature)] };
        invoke('poll', { ...signed, command: { ...command, payload: 'modified' } });
        invoke('poll', signed);
        invoke('poll', signed);
        await new Promise((resolve) => setTimeout(resolve, 40));
        expect(a.sent).toEqual([]);
        expect(b.sent).toEqual(['fixture']);
        b.readyState = Socket.CLOSED;
        b.dispatchEvent(new Event('close'));
        const result = invoke('poll');
        expect(result.results.map((r) => r.success)).toEqual([true]);
        expect(result.events.map((e) => [e.kind, e.requestId])).toEqual([
            ['sent', command.requestId],
            ['closed', command.requestId],
        ]);
    } finally {
        invoke('stop');
    }
    expect(scope.WebSocket).toBe(Socket);
    expect(Socket.prototype.send).toBe(nativeSend);
    expect(scope[key]).toBeUndefined();
});
