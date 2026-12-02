import { attach, kind } from './worker-socket.js';

if (kind === 'shared') {
    self.onconnect = ({ ports }) => attach(ports[0]);
} else {
    attach(self);
}
