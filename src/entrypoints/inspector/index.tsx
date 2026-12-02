import { createRoot } from 'react-dom/client';

import { refreshLanguage } from '../../i18n';
import { loadPreferences } from '../../lib/preferences';

import './index.css';
import { App } from './App';
import { readColorMode, readThemePreference, resolveDarkMode, resolveThemeSeason } from './theme';

const rootElement = document.getElementById('inspector-root');

if (!rootElement) throw new Error('找不到 Inspector 根节点');

loadPreferences()
    .then(async (saved) => {
        document.documentElement.dataset.season = resolveThemeSeason(readThemePreference(saved.get('theme')));
        document.documentElement.dataset.colorMode = resolveDarkMode(readColorMode(saved.get('color-mode')))
            ? 'dark'
            : 'light';
        await refreshLanguage();
        createRoot(rootElement).render(<App saved={saved} />);
    })
    .catch((error: Error) => {
        rootElement.textContent = error.message;
        console.error(error);
    });
