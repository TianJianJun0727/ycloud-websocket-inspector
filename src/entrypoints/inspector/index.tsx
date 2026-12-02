import { createRoot } from 'react-dom/client';

import { refreshLanguage } from '../../i18n';

import './index.css';
import { App } from './App';

const rootElement = document.getElementById('inspector-root');

if (!rootElement) throw new Error('找不到 Inspector 根节点');

refreshLanguage()
    .then(() => createRoot(rootElement).render(<App />))
    .catch((error: Error) => {
        rootElement.textContent = error.message;
        console.error(error);
    });
