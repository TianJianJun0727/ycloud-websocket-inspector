import { untrack } from 'svelte';

import { savePreference, type Preference } from '../../lib/preferences';

/** Keep the startup snapshot read-only, including when multiple Inspectors are open. */
export function watchPreference<T>(key: Preference, read: () => T, serialize: (value: T) => string) {
    let previous = untrack(() => serialize(read()));
    $effect(() => {
        const next = serialize(read());
        if (next === previous) return;
        previous = next;
        void savePreference(key, next);
    });
}
