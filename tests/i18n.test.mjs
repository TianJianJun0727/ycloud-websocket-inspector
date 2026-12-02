import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

import { languages, resolveLocale } from '../src/i18n/index.ts';

const readJson = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort();

describe('Inspector languages', () => {
    test('uses the first supported language, including regional and script variants', () => {
        for (const [tags, expected] of [
            [['uk-UA', 'de-AT', 'en'], 'de'],
            [['zh-HK'], 'zh-TW'],
            [['zh_Hant_CN'], 'zh-TW'],
            [['zh-Hans-TW'], 'zh-CN'],
            [['zh-SG'], 'zh-CN'],
            [['pt-PT'], 'pt-BR'],
            [['bad tag', 'ja-JP'], 'ja'],
            [['ar'], 'en'],
            [[], 'en'],
        ])
            expect(resolveLocale(tags)).toBe(expected);
    });

    const english = readJson('../src/locales/en.json');
    for (const locale of Object.keys(languages)) {
        test(`${locale} covers the interface, substitutions and extension metadata`, () => {
            const catalog = readJson(`../src/locales/${locale.replace('-', '_')}.json`);
            expect(Object.keys(catalog).sort()).toEqual(Object.keys(english).sort());
            for (const [key, translation] of Object.entries(catalog)) {
                expect(translation.trim()).not.toBe('');
                expect(placeholders(translation)).toEqual(placeholders(english[key]));
            }
            expect(catalog.catalogLocale).toBe(locale);
            expect(catalog.extensionName).toBeTruthy();
            expect(catalog.extensionDescription).toBeTruthy();
            expect(catalog.actionTitle).toBeTruthy();
        });
    }
});
