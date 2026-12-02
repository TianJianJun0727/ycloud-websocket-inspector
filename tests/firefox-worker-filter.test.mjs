import { describe, expect, test } from 'bun:test';
import { runInNewContext } from 'node:vm';

import { workerPrefix } from '../src/lib/firefox/worker-filter.ts';

const bytes = (source) => new TextEncoder().encode(source);

describe('Firefox Worker script instrumentation', () => {
    for (const [name, source, strict] of [
        ['classic', 'self.strict = (function(){return this===undefined})();', false],
        ['strict', '/* generated */\n"use strict"; self.strict = (function(){return this===undefined})();', true],
    ]) {
        test('preserves ' + name + ' script semantics', () => {
            const prefix = workerPrefix(bytes(source), 'self.installed=true;');
            expect(prefix).not.toBeNull();
            const self = {};
            runInNewContext(new TextDecoder().decode(prefix) + source, { self });
            expect(self).toEqual({ installed: true, strict });
        });
    }
    test('passes ambiguous or incomplete prologues and non-UTF-8 input through', () => {
        for (const source of [
            '/* incomplete',
            '// partial first chunk',
            '"use strict"\nentry()',
            '"use asm";entry()',
            '#!js\nentry()',
            '\uFEFFentry()',
            '\u0000',
        ]) {
            expect(workerPrefix(bytes(source), 'probe();')).toBeNull();
        }
    });
});
