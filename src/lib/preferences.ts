import { browser } from 'wxt/browser';
import { storage } from 'wxt/utils/storage';

const names = [
    'language',
    'theme',
    'color-mode',
    'scan-interval',
    'connection-filters-v1',
    'connection-group-v1',
    'connection-sort-v2',
    'frame-sort-v1',
    'display-settings-v1',
] as const;
export type Preference = (typeof names)[number];
export type SavedPreferences = ReadonlyMap<Preference, string>;
const legacyKey = (name: Preference) => 'ycloud-ws-' + name;
const key = (name: Preference) => `local:ycloud-ws-${name}` as const;
const inExtension = () => Boolean(browser?.runtime?.id);

// The standalone Inspector demo has no extension storage API.
export async function loadPreferences(): Promise<SavedPreferences> {
    const legacy = new Map<Preference, string>();
    for (const name of names) {
        const value = localStorage.getItem(legacyKey(name));
        if (value !== null) legacy.set(name, value);
    }
    if (!inExtension()) return legacy;

    const load = async () => {
        const items = await storage.getItems(names.map(key));
        const values = new Map<Preference, string>();
        const missing = [];
        for (const [index, name] of names.entries()) {
            const stored: unknown = items[index]?.value;
            const value = legacy.get(name);
            if (typeof stored === 'string') values.set(name, stored);
            else if (value !== undefined) {
                values.set(name, value);
                missing.push({ key: key(name), value });
            }
        }
        if (missing.length) await storage.setItems(missing);
        // A failed copy leaves the old preferences available for the next startup.
        for (const name of legacy.keys()) localStorage.removeItem(legacyKey(name));
        return values;
    };
    // Multiple Inspector windows can open together on the first run after upgrading.
    return legacy.size ? navigator.locks.request('ycloud-ws-preference-migration', load) : load();
}

export async function savePreference(name: Preference, value: string) {
    if (inExtension()) await storage.setItem(key(name), value);
    else localStorage.setItem(legacyKey(name), value);
}

export function readLanguagePreference() {
    return inExtension()
        ? storage.getItem<string>(key('language'))
        : Promise.resolve(localStorage.getItem(legacyKey('language')));
}

export function watchLanguagePreference(refresh: () => void) {
    if (inExtension()) return storage.watch(key('language'), refresh);
    const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === legacyKey('language')) refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
}
