import type { DiscoveredSocket, SocketRecord } from '../types/capture';

export interface IdentifiedSocket {
    requestId: string;
    socket: SocketRecord;
    runtimeId?: string;
}

/** 将运行时 readyState 转换为连接列表使用的状态。 */
const runtimeSocketStatus = (readyState: number): SocketRecord['status'] => (readyState === 0 ? 'connecting' : 'open');

/**
 * 将 Runtime.queryObjects 发现的活动连接补成可展示的占位连接。
 * 已经收到 CDP requestId 的真实连接会抵扣同 URL 占位数量，避免重复统计。
 */
export const reconcileRuntimeSockets = (
    existingSockets: Iterable<[string, SocketRecord]>,
    discoveredSockets: DiscoveredSocket[],
    createRequestId: () => string,
    now = Date.now(),
): IdentifiedSocket[] => {
    const existing = [...existingSockets];
    const realSocketCounts = new Map<string, number>();
    const claimedRuntimeIds = new Set<string>();
    const runtimeSockets = new Map<string, IdentifiedSocket[]>();

    for (const [requestId, socket] of existing) {
        if (!socket.url || socket.status === 'closed') continue;
        if (socket.urlSource === 'runtime') {
            const candidates = runtimeSockets.get(socket.url) || [];
            candidates.push({ requestId, socket });
            runtimeSockets.set(socket.url, candidates);
        } else {
            realSocketCounts.set(socket.url, (realSocketCounts.get(socket.url) || 0) + 1);
            if (socket.runtimeId) claimedRuntimeIds.add(socket.runtimeId);
        }
    }

    const discoveredByUrl = new Map<string, DiscoveredSocket[]>();
    for (const socket of discoveredSockets) {
        if (!socket.url || socket.readyState > 1) continue;
        const candidates = discoveredByUrl.get(socket.url) || [];
        candidates.push(socket);
        discoveredByUrl.set(socket.url, candidates);
    }

    const result: IdentifiedSocket[] = [];
    for (const [url, discovered] of discoveredByUrl) {
        const requiredCount = Math.max(0, discovered.length - (realSocketCounts.get(url) || 0));
        if (requiredCount === 0) continue;
        const reusable = runtimeSockets.get(url) || [];
        const reusableById = new Map(
            reusable.filter(({ socket }) => socket.runtimeId).map((entry) => [entry.socket.runtimeId, entry]),
        );
        const reusableWithoutId = reusable.filter(({ socket }) => !socket.runtimeId).values();
        const unclaimed = discovered.filter(({ runtimeId }) => !runtimeId || !claimedRuntimeIds.has(runtimeId));
        // 手动重新发现时保留已知的运行时实例映射，堆查询的顺序可能变化。
        unclaimed.sort(
            (left, right) => Number(reusableById.has(right.runtimeId)) - Number(reusableById.has(left.runtimeId)),
        );
        for (const { runtimeId, readyState, executionContextId } of unclaimed.slice(0, requiredCount)) {
            const previous = reusableById.get(runtimeId) ?? reusableWithoutId.next().value;
            result.push({
                requestId: previous?.requestId || (runtimeId ? `runtime:${runtimeId}` : createRequestId()),
                runtimeId,
                socket: {
                    url,
                    createdAt: previous?.socket.createdAt || now,
                    closedAt: null,
                    status: runtimeSocketStatus(readyState),
                    urlSource: 'runtime',
                    runtimeId: runtimeId || previous?.socket.runtimeId,
                    executionContextId: executionContextId ?? previous?.socket.executionContextId,
                },
            });
        }
    }
    return result;
};
