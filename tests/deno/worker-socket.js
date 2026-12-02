import { connect } from './socket.js';

// Open from a static import, before the Worker entry module body executes.
export const kind = 'onconnect' in self ? 'shared' : 'dedicated';
const clients = new Set();
const connection = connect(kind, (event) => {
    for (const client of clients) client.postMessage(event);
});

export function attach(client) {
    clients.add(client);
    const { id, socket } = connection;
    client.onmessage = ({ data }) => {
        if (data.type === 'detach') {
            clients.delete(client);
            client.close?.();
        } else if (data.type === 'send' && socket.readyState === WebSocket.OPEN) {
            socket.send(data.text);
        }
    };
    client.postMessage({ id, kind, event: 'attached', data: '', state: socket.readyState, trusted: true });
}
