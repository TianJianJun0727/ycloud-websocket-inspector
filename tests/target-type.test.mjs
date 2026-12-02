import { describe, expect, test } from 'bun:test';

import { resolveWebSocketTargetType } from '../src/lib/target-type.ts';

describe('websocket target type', () => {
    test.each(['page', 'worker', 'shared_worker'])('preserves CDP target type %s', (type) => {
        expect(resolveWebSocketTargetType(type)).toBe(type);
    });

    test('excludes unrelated targets', () => {
        expect(resolveWebSocketTargetType('service_worker')).toBeNull();
        expect(resolveWebSocketTargetType('other')).toBeNull();
    });
});
