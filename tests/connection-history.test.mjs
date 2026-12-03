import { describe, expect, test } from 'bun:test';

import { buildConnectionHistory, timelineRows } from '../src/entrypoints/inspector/connection-history.ts';
import { readingIndex } from '../src/entrypoints/inspector/timeline-reading.ts';

const attempt = (id, start, end, overrides = {}) => ({
    key: 'owner::' + id,
    targetId: 'owner',
    requestId: id,
    tabId: 1,
    targetType: 'page',
    url: 'wss://example.test/ws',
    targetUrl: 'https://example.test/page',
    createdAt: start,
    closedAt: end,
    status: end == null ? 'open' : 'closed',
    ...overrides,
});
const frame = (id, requestId, receivedAt) => ({ id, requestId, targetId: 'owner', receivedAt });
const a = attempt('a', 1, 4),
    b = attempt('b', 4, 6, { hadError: true }),
    c = attempt('c', 8, null);
describe('connection history', () => {
    test('finds the latest attempt regardless of snapshot order and preserves error history', () => {
        const h = buildConnectionHistory([c, a, b]);
        expect(h.heads).toEqual([c]);
        for (const item of [a, b, c]) expect(h.attempts.get(item.key)).toEqual([a, b, c]);
    });
    test.each([
        { tabId: 2 },
        { url: 'wss://example.test/ws?token=2' },
        { targetUrl: 'https://example.test/other' },
        { targetType: 'worker' },
        { createdAt: null },
        { createdAt: 8, closedAt: 7 },
        { url: '' },
    ])('keeps different owners, addresses and incomplete observations separate: %j', (overrides) => {
        expect(buildConnectionHistory([a, { ...c, ...overrides }]).heads).toHaveLength(2);
    });
    test.each(['worker', 'shared_worker'])('does not conflate different %s contexts', (targetType) => {
        const first = { ...a, targetType },
            next = { ...c, targetType };
        expect(buildConnectionHistory([first, next]).heads).toHaveLength(1);
        expect(buildConnectionHistory([first, { ...next, targetId: 'other-worker' }]).heads).toHaveLength(2);
    });
    test('isolates every member of an overlapping cluster and resumes grouping later', () => {
        const records = [
            a,
            attempt('x', 5, 10),
            attempt('y', 6, 7),
            attempt('z', 9, 11),
            attempt('next', 12, 13),
            attempt('last', 14, null),
        ];
        expect(buildConnectionHistory(records).heads.map((v) => v.requestId)).toEqual(['a', 'x', 'y', 'z', 'last']);
    });
    test('treats simultaneous starts and absent close times conservatively', () => {
        expect(buildConnectionHistory([a, { ...b, createdAt: 1 }]).heads).toHaveLength(2);
        expect(buildConnectionHistory([{ ...a, closedAt: null }, c]).heads).toHaveLength(2);
    });
    test('emits two distinct timestamped boundaries without altering traffic or fabricating a first reconnect', () => {
        const frames = [frame(1, 'a', 4), frame(2, 'b', 4), frame(3, 'c', 8)];
        const rows = timelineRows(frames, [a, b, c], 'asc');
        expect(rows.map((v) => v.id)).toEqual([
            1,
            'end:owner::a',
            'start:owner::b',
            2,
            'end:owner::b',
            'start:owner::c',
            3,
        ]);
        expect(rows[4].hadError).toBe(true);
        expect(
            rows.filter((row) => row.kind === 'reconnectEvent').map(({ attempt, gapMs }) => [attempt, gapMs]),
        ).toEqual([
            [1, 0],
            [2, 2],
        ]);

        expect(timelineRows([...frames].reverse(), [a, b, c], 'desc')).toEqual([...rows].reverse());
        expect(timelineRows([], [a, b, c], 'asc')).toHaveLength(4);
        expect(timelineRows(frames, [c], 'asc')).toBe(frames);
    });
    test('an archived session without an observed end does not hide future reconnects', () => {
        const archived = attempt('archived', 0, null, { status: 'closed' });
        const { heads, attempts } = buildConnectionHistory([archived, a, b, c]);
        expect(heads).toEqual([archived, c]);
        expect(attempts.get(c.key)).toEqual([a, b, c]);
        expect(timelineRows([], [archived], 'asc')).toEqual([]);
    });
    test('handles a long retry storm as one chain', () => {
        const many = Array.from({ length: 3000 }, (_, i) => attempt(String(i), i * 2, i * 2 + 1));
        const history = buildConnectionHistory(many);
        expect(history.heads).toEqual([many.at(-1)]);
        expect(timelineRows([], history.attempts.get(many[0].key), 'asc')).toHaveLength(5999);
    });
});

describe('reading a live timeline', () => {
    const rows = [frame(1, 'a', 1), { id: 'end:a', receivedAt: 2 }, frame(2, 'b', 3)];
    const position = { anchor: 'end:a', time: 2, index: 1, length: 3, inset: 7, watermark: 2 };
    test('preserves the same event on append, prepend or a change of sort direction', () => {
        const latest = frame(3, 'b', 4);
        expect(readingIndex([...rows, latest], position, 'asc')).toBe(1);
        expect(readingIndex([latest, ...rows.toReversed()], position, 'desc')).toBe(2);
        expect(readingIndex([rows[1], rows[2], latest], position, 'asc')).toBe(0);
    });
    test('returns the closest remaining boundary in reading order after eviction', () => {
        expect(readingIndex([rows[0], rows[2]], position, 'asc')).toBe(1);
        expect(readingIndex([rows[2], rows[0]], position, 'desc')).toBe(1);
        expect(readingIndex([], position, 'desc')).toBe(-1);
    });
});
