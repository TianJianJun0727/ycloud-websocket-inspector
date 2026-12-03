import type { ConnectionRecord, FrameRecord } from '../../types/capture';

/** Group only sequential attempts with the same endpoint and an identifiable owner. */
export function buildConnectionHistory(records: ConnectionRecord[]) {
    const attempts = new Map<string, ConnectionRecord[]>();
    const owners = new Map<string, ConnectionRecord[]>();
    const heads: ConnectionRecord[] = [];
    const parallel = new Set<string>();
    function save(chain: ConnectionRecord[]) {
        heads.push(chain[chain.length - 1]!);
        for (const record of chain) attempts.set(record.key, chain);
    }
    for (const record of records) {
        if (
            !record.url ||
            !record.targetUrl ||
            !record.targetId ||
            record.createdAt == null ||
            (record.status === 'closed' && record.closedAt == null) ||
            (record.closedAt != null && record.closedAt < record.createdAt)
        ) {
            save([record]);
            continue;
        }
        const owner = record.targetType === 'page' && record.tabId != null ? record.tabId : record.targetId;
        const key = JSON.stringify([record.targetType, owner, record.targetUrl, record.url]);
        const bucket = owners.get(key);
        if (bucket) bucket.push(record);
        else owners.set(key, [record]);
    }
    for (const bucket of owners.values()) {
        bucket.sort((a, b) => a.createdAt! - b.createdAt!);
        let chain: ConnectionRecord[] = [];
        let index = 0;
        while (index < bucket.length) {
            const first = bucket[index]!;
            let end = first.status === 'closed' ? (first.closedAt ?? Infinity) : Infinity;
            let next = index + 1;
            // Overlapping lifetimes make both the predecessor and successor ambiguous.
            while (next < bucket.length) {
                const record = bucket[next]!;
                if (record.createdAt! >= end && record.createdAt !== first.createdAt) break;
                end = Math.max(end, record.status === 'closed' ? (record.closedAt ?? Infinity) : Infinity);
                next++;
            }
            if (next === index + 1) chain.push(first);
            else {
                if (chain.length) save(chain);
                chain = [];
                for (const record of bucket.slice(index, next)) {
                    parallel.add(record.key);
                    save([record]);
                }
            }
            index = next;
        }
        if (chain.length) save(chain);
    }
    return { heads, attempts, parallel };
}

export interface LifecycleRow {
    kind: 'disconnectEvent' | 'reconnectEvent';
    id: string;
    receivedAt: number;
    attempt: number;
    gapMs?: number;
    hadError?: boolean;
}

export function timelineRows(
    frames: FrameRecord[],
    attempts: ConnectionRecord[],
    order: 'asc' | 'desc',
): (FrameRecord | LifecycleRow)[] {
    const events: LifecycleRow[] = [];
    const ranks = new Map<string, number>();
    for (const [index, record] of attempts.entries()) {
        ranks.set(record.key, index);
        const previousEnd = attempts[index - 1]?.closedAt;
        if (index && record.createdAt != null)
            events.push({
                id: 'start:' + record.key,
                kind: 'reconnectEvent',
                gapMs: previousEnd == null ? undefined : record.createdAt - previousEnd,
                receivedAt: record.createdAt,
                attempt: index,
            });
        if (record.status === 'closed' && record.closedAt != null)
            events.push({
                id: 'end:' + record.key,
                kind: 'disconnectEvent',
                receivedAt: record.closedAt,
                attempt: index,
                hadError: record.hadError,
            });
    }
    if (!events.length) return frames;
    // At the same millisecond, keep each attempt's start, frames and end together.
    const rank = (row: FrameRecord | LifecycleRow) =>
        'kind' in row
            ? row.attempt * 3 + (row.kind === 'disconnectEvent' ? 2 : 0)
            : (ranks.get(row.targetId + '::' + row.requestId) ?? 0) * 3 + 1;
    const sign = order === 'asc' ? 1 : -1;
    return [...frames, ...events].sort((a, b) => sign * (a.receivedAt - b.receivedAt || rank(a) - rank(b)));
}
