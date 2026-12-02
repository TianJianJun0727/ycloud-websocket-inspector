import { useEffect, useRef, useState } from 'react';

import { savePreference, type Preference } from '../../lib/preferences';

/** Only persist user edits. Opening a second Inspector must not write its startup snapshot back. */
export function useSavedPreference<T>(key: Preference, initial: () => T, serialize: (value: T) => string) {
    const [value, setValue] = useState(initial);
    const previous = useRef(value);
    useEffect(() => {
        if (previous.current === value) return;
        const before = serialize(previous.current);
        const after = serialize(value);
        previous.current = value;
        if (before !== after) void savePreference(key, after);
    }, [key, serialize, value]);
    return [value, setValue] as const;
}
