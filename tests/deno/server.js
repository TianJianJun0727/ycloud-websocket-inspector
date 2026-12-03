// deno run --allow-net=127.0.0.1:52564 --allow-read=tests/deno tests/deno/server.js
const port = 52564;
const origin = 'http://127.0.0.1:' + port;
const events = [];
let sequence = 0;

function record(id, kind, data) {
    events.push({ seq: ++sequence, id, kind, data, at: Date.now() });
    if (events.length > 4096) events.splice(0, 1024);
}

const assets = new Map([
    ['/', 'index.html'],
    ['/page.js', 'page.js'],
    ['/socket.js', 'socket.js'],
    ['/worker.js', 'worker.js'],
    ['/worker-socket.js', 'worker-socket.js'],
]);

Deno.serve({ hostname: '127.0.0.1', port }, async (request) => {
    const url = new URL(request.url);
    if (url.origin !== origin || request.method !== 'GET') return new Response(null, { status: 403 });
    if (url.pathname.startsWith('/ws/')) {
        if (request.headers.get('origin') !== origin) return new Response(null, { status: 403 });
        if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response(null, { status: 426 });
        const id = url.pathname.slice(4);
        if (!/^(page|dedicated|shared)-[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 400 });
        if (url.searchParams.has('cycle')) {
            // Reject the first retry only. Each fixture page uses a fresh connection ID.
            const prior = events.filter((event) => event.id === id);
            if (prior.some((event) => event.kind === 'close') && !prior.some((event) => event.kind === 'rejected')) {
                record(id, 'rejected', null);
                return new Response(null, { status: 503 });
            }
        }
        const { socket, response } = Deno.upgradeWebSocket(request);
        socket.onopen = () => record(id, 'open', null);
        socket.onmessage = ({ data }) => {
            if (typeof data !== 'string' || data.length > 4096) {
                socket.close(1009, 'Text messages up to 4096 characters');
                return;
            }
            record(id, 'received', data);
            socket.send('echo: ' + data);
        };
        socket.onclose = ({ code, reason }) => record(id, 'close', { code, reason });
        return response;
    }
    if (url.pathname === '/events') return Response.json(events, { headers: { 'Cache-Control': 'no-store' } });
    const asset = assets.get(url.pathname);
    if (!asset) return new Response(null, { status: 404 });
    return new Response(await Deno.readFile(new URL(asset, import.meta.url)), {
        headers: {
            'Content-Type': (asset.endsWith('.js') ? 'text/javascript' : 'text/html') + '; charset=utf-8',
            'Cache-Control': 'no-store',
            'Content-Security-Policy':
                "default-src 'self'; script-src 'self'; style-src 'unsafe-inline'; worker-src 'self'; connect-src 'self' ws://127.0.0.1:52564; frame-ancestors 'none'",
        },
    });
});
