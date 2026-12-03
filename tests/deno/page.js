import { connect } from './socket.js';

const start = document.querySelector('#start');
const send = document.querySelector('#send');
const log = document.querySelector('#log');
const states = ['连接中', '已连接', '关闭中', '已关闭'];
let page, dedicated, shared;

function display(event) {
    const row = document.getElementById(event.kind);
    row.cells[1].textContent = event.id;
    row.cells[2].textContent = states[event.state];
    row.dataset.state = event.state;
    send.disabled = !Array.from(document.querySelectorAll('tbody tr')).every((r) => r.dataset.state === '1');
    const item = document.createElement('li');
    item.dataset.id = event.id;
    item.dataset.event = event.event;
    item.dataset.trusted = String(event.trusted);
    item.textContent = [new Date().toLocaleTimeString(), event.kind, event.event, event.data].join(' ');
    log.prepend(item);
    if (log.children.length > 100) log.lastElementChild.remove();
}

function begin() {
    start.disabled = true;
    sessionStorage.setItem('ws-fixture-active', '1');
    page = connect('page', display);
    dedicated = new Worker('/worker.js', { type: 'module' });
    dedicated.onmessage = ({ data }) => display(data);
    shared = new SharedWorker('/worker.js', { name: 'deno-websocket-fixture', type: 'module' });
    shared.port.onmessage = ({ data }) => display(data);
}

start.onclick = begin;
document.querySelector('#sender').onsubmit = (event) => {
    event.preventDefault();
    const text = document.querySelector('#text').value;
    page.socket.send(text);
    dedicated.postMessage({ type: 'send', text });
    shared.port.postMessage({ type: 'send', text });
};
globalThis.addEventListener('pagehide', () => {
    shared?.port.postMessage({ type: 'detach' });
    shared?.port.close();
});
if (sessionStorage.getItem('ws-fixture-active') === '1') begin();

const cycleUrl = new URL('/ws/page-' + crypto.randomUUID() + '?cycle=1', location.href);
cycleUrl.protocol = 'ws:';
const openCycle = document.querySelector('#cycle-open');
const closeCycle = document.querySelector('#cycle-close');
const cycleStatus = document.querySelector('#cycle-status');
let cycleSocket;
let cycleNumber = 0;
openCycle.onclick = () => {
    openCycle.disabled = true;
    const socket = new WebSocket(cycleUrl);
    cycleSocket = socket;
    cycleNumber++;
    cycleStatus.dataset.url = socket.url;
    socket.onopen = () => {
        closeCycle.disabled = false;
        socket.send('attempt-' + cycleNumber);
    };
    socket.onmessage = (event) => {
        cycleStatus.textContent = event.data;
    };
    socket.onclose = () => {
        openCycle.disabled = false;
        closeCycle.disabled = true;
        cycleStatus.textContent = 'closed-' + cycleNumber;
    };
};
closeCycle.onclick = () => cycleSocket?.close(1000);
