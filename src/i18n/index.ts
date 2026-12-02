import { i18n, type GeneratedI18nStructure } from '#i18n';

type Key = Exclude<keyof GeneratedI18nStructure, `@@${string}`>;
type NamedKey = {
    [K in Key]: GeneratedI18nStructure[K] extends { namedSubstitutions: readonly string[] } ? K : never;
}[Key];
export type MessageKey = Exclude<Key, NamedKey>;
type Values<K extends NamedKey> = Record<GeneratedI18nStructure[K]['namedSubstitutions'][number], string | number>;
type Catalog = Record<Key, { message: string }>;

const native = globalThis.chrome?.i18n ? i18n : undefined;

export const languages = {
    en: 'English',
    'zh-CN': '简体中文',
    'zh-TW': '繁體中文',
    de: 'Deutsch',
    es: 'Español',
    fr: 'Français',
    ja: '日本語',
    ko: '한국어',
    'pt-BR': 'Português (Brasil)',
} as const;
export type Locale = keyof typeof languages;
export type LanguagePreference = 'auto' | Locale;
const storageKey = 'ycloud-ws-language';
const listeners = new Set<() => void>();

export function resolveLocale(preferences: readonly string[]): Locale {
    for (const tag of preferences) {
        let locale: Intl.Locale;
        try {
            locale = new Intl.Locale(tag.replaceAll('_', '-'));
        } catch {
            continue;
        }
        if (locale.language === 'zh') return locale.maximize().script === 'Hant' ? 'zh-TW' : 'zh-CN';
        if (locale.language === 'pt') return 'pt-BR';
        if (Object.hasOwn(languages, locale.language)) return locale.language as Locale;
    }
    return 'en';
}

function readLanguage() {
    const stored = globalThis.localStorage?.getItem(storageKey);
    const preference: LanguagePreference = stored && Object.hasOwn(languages, stored) ? (stored as Locale) : 'auto';
    const locale = preference === 'auto' ? resolveLocale(globalThis.navigator?.languages ?? []) : preference;
    return { preference, locale, collator: new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }) };
}

let current = readLanguage();
let catalog: Catalog | undefined;
let loadedLocale: Locale | undefined;
let revision = 0;
export const getLanguage = () => current;

// Chrome chooses its own UI language. Explicit overrides and the standalone demo
// read the same packaged messages that the WXT module generates for the manifest.
export async function refreshLanguage() {
    const request = ++revision;
    const next = readLanguage();
    if (next.locale === loadedLocale && next.preference === current.preference) return;
    let nextCatalog: Catalog | undefined;
    if (native?.t('catalogLocale') !== next.locale) {
        if (next.locale === loadedLocale && catalog) nextCatalog = catalog;
        else {
            const path = '/_locales/' + next.locale.replace('-', '_') + '/messages.json';
            const response = await fetch(path);
            if (!response.ok) throw new Error('Could not load ' + path + ' (HTTP ' + response.status + ')');
            nextCatalog = (await response.json()) as Catalog;
        }
    }
    if (request !== revision) return;
    catalog = nextCatalog;
    loadedLocale = next.locale;
    current = next;
    for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) void refreshLanguage();
}
export function subscribeLanguage(listener: () => void) {
    listeners.add(listener);
    window.addEventListener('languagechange', refreshLanguage);
    window.addEventListener('storage', onStorage);
    void refreshLanguage();
    return () => {
        listeners.delete(listener);
        if (!listeners.size) {
            window.removeEventListener('languagechange', refreshLanguage);
            window.removeEventListener('storage', onStorage);
        }
    };
}
export function setLanguage(value: string) {
    if (value === 'auto') localStorage.removeItem(storageKey);
    else if (Object.hasOwn(languages, value)) localStorage.setItem(storageKey, value);
    else return;
    return refreshLanguage();
}

type TranslationArgs = [MessageKey] | { [K in NamedKey]: [K, Values<K>] }[NamedKey];

export function t(...args: TranslationArgs): string {
    const [key, values] = args;
    if (catalog) {
        const { message } = catalog[key];
        return values
            ? message.replace(/\{(\w+)\}/g, (token, name: string) =>
                  Object.hasOwn(values, name) ? String((values as Record<string, string | number>)[name]) : token,
              )
            : message;
    }
    if (!native) throw new Error('Inspector language has not been initialized');
    return args.length === 1 ? native.t(args[0]) : native.t(args[0], args[1]);
}
