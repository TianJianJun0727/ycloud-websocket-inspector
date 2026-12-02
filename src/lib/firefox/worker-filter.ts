import { firefoxRealm } from './realm';

interface StreamFilter {
    ondata: ((e: { data: ArrayBuffer }) => void) | null;
    onstop: (() => void) | null;
    write(data: ArrayBuffer | Uint8Array): void;
    close(): void;
}
export interface FirefoxSite {
    publicKey: JsonWebKey;
    signingKey: CryptoKey;
    tabId: number;
    origin: string;
    key: string;
}
// Prefix executable JS only when we can preserve its directive mode and encoding.
export function workerPrefix(data: Uint8Array, source: string): Uint8Array | null {
    if (!data.length || data.includes(0)) return null;
    const text = new TextDecoder().decode(data.subarray(0, 32768));
    const start = text.replace(/^(?:\s+|\/\/[^\n\r]*(?:\n|\r)|\/\*[\s\S]*?\*\/)+/, '');
    if (!start || start.startsWith('/') || start.startsWith('#') || data[0] === 0xef) return null;
    const strict = /^(?:"use strict"|'use strict')\s*;/.test(start);
    if (!strict && (start.startsWith('"') || start.startsWith("'"))) return null;
    return new TextEncoder().encode((strict ? '"use strict";' : '') + source + '\n');
}

export function monitorFirefoxWorkers(site: FirefoxSite) {
    const requests = new Set<string>();
    const api = (globalThis as unknown as { browser: { webRequest: { filterResponseData(id: string): StreamFilter } } })
        .browser.webRequest;
    const filter = {
        urls: [new URL(site.origin).protocol + '//' + new URL(site.origin).hostname + '/*'],
        types: ['script' as const],
    };
    const before = (d: chrome.webRequest.OnBeforeSendHeadersDetails): undefined => {
        const doc = (d as typeof d & { documentUrl?: string }).documentUrl || d.initiator;
        if (!doc || new URL(doc).origin !== site.origin || new URL(d.url).origin !== site.origin) return;
        if (d.tabId !== site.tabId && d.tabId !== -1) return;
        const dest = d.requestHeaders?.find((h) => h.name.toLowerCase() === 'sec-fetch-dest')?.value;
        if (dest === 'worker' || dest === 'sharedworker') requests.add(d.requestId);
    };
    const response = (d: chrome.webRequest.OnHeadersReceivedDetails): undefined => {
        const isWorkerScript = requests.delete(d.requestId);
        const mime = d.responseHeaders?.find((h) => h.name.toLowerCase() === 'content-type')?.value || '';
        if (
            !isWorkerScript ||
            d.statusCode !== 200 ||
            new URL(d.url).origin !== site.origin ||
            !/^(?:application|text)\/(?:x-)?(?:java|ecma)script(?:\s*;|$)/i.test(mime)
        )
            return;
        const stream = api.filterResponseData(d.requestId);
        const source =
            ';try{(' +
            firefoxRealm.toString() +
            ')(' +
            JSON.stringify(site.origin) +
            ',' +
            JSON.stringify(site.key) +
            ',' +
            JSON.stringify(site.publicKey) +
            ',("onconnect" in self?"shared_worker":"worker"),"install")}catch{};';
        let first = true;
        stream.ondata = ({ data }) => {
            if (first) {
                first = false;
                const prefix = workerPrefix(new Uint8Array(data), source);
                if (prefix) stream.write(prefix);
            }
            stream.write(data);
        };
        stream.onstop = () => stream.close();
    };
    const clean = (d: { requestId: string }) => {
        requests.delete(d.requestId);
    };
    chrome.webRequest.onBeforeSendHeaders.addListener(before, filter, ['requestHeaders']);
    chrome.webRequest.onHeadersReceived.addListener(response, filter, ['blocking', 'responseHeaders']);
    chrome.webRequest.onErrorOccurred.addListener(clean, filter);
    chrome.webRequest.onBeforeRedirect.addListener(clean, filter);
    return () => {
        chrome.webRequest.onBeforeSendHeaders.removeListener(before);
        chrome.webRequest.onHeadersReceived.removeListener(response);
        chrome.webRequest.onErrorOccurred.removeListener(clean);
        chrome.webRequest.onBeforeRedirect.removeListener(clean);
        requests.clear();
    };
}
