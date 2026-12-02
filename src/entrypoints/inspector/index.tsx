import { createRoot } from 'react-dom/client';

import { refreshLanguage } from '../../i18n';

import './index.css';
import { App } from './App';
import { readColorMode, readThemePreference, resolveDarkMode, resolveThemeSeason } from './theme';

const rootElement = document.getElementById('inspector-root');

if (!rootElement) throw new Error('找不到 Inspector 根节点');

document.documentElement.dataset.season = resolveThemeSeason(readThemePreference());
document.documentElement.dataset.colorMode = resolveDarkMode(readColorMode()) ? 'dark' : 'light';

refreshLanguage()
    .then(() => createRoot(rootElement).render(<App />))
    .catch((error: Error) => {
        rootElement.textContent = error.message;
        console.error(error);
    });
