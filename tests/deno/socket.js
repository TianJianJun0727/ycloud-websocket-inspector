export function connect(kind, notify) {
    const id = kind + '-' + crypto.randomUUID();
    const socket = new WebSocket('ws://' + location.host + '/ws/' + id);
    const report = (event, data, trusted = true) =>
        notify({ id, kind, event, data, trusted, state: socket.readyState });
    socket.onopen = () => {
        report('open', '');
        socket.send('hello ' + id);
    };
    socket.onmessage = (e) => report('message', e.data, e.isTrusted);
    socket.onerror = (e) => report('error', '', e.isTrusted);
    socket.onclose = (e) => report('close', String(e.code), e.isTrusted);
    return { id, socket };
}
