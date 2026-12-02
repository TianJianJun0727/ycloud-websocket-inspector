import { createSubscriber } from 'svelte/reactivity';

import { getLanguage as readLanguage, subscribeLanguage, t as translate } from '../../i18n';

export { languages, setLanguage, type LanguagePreference, type Locale, type MessageKey } from '../../i18n';

const track = createSubscriber(subscribeLanguage);

export function getLanguage() {
    track();
    return readLanguage();
}

export function t(...args: Parameters<typeof translate>) {
    track();
    return translate(...args);
}
