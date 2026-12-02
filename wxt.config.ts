import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

import packageJson from './package.json';

export default defineConfig({
    srcDir: 'src',
    manifestVersion: 3,
    modules: ['@wxt-dev/module-svelte', '@wxt-dev/i18n/module'],
    manifest: ({ browser }) => ({
        name: '__MSG_extensionName__',
        version: packageJson.version,
        description: '__MSG_extensionDescription__',
        default_locale: 'en',
        ...(browser === 'firefox'
            ? {
                  permissions: [
                      'activeTab',
                      'storage',
                      'scripting',
                      'webRequest',
                      'webRequestBlocking',
                      'webRequestFilterResponse',
                  ],
                  optional_host_permissions: ['http://*/*', 'https://*/*'],
                  browser_specific_settings: {
                      gecko: {
                          id: 'websocket-inspector@ycloud.dev',
                          strict_min_version: '140.0',
                          data_collection_permissions: { required: ['none'] },
                      },
                  },
              }
            : { minimum_chrome_version: '125', permissions: ['debugger', 'tabs', 'storage'] }),
        action: {
            default_title: '__MSG_actionTitle__',
            default_icon: {
                16: 'assets/icon-16.png',
                32: 'assets/icon-32.png',
            },
        },
        icons: {
            16: 'assets/icon-16.png',
            32: 'assets/icon-32.png',
            48: 'assets/icon-48.png',
            128: 'assets/icon-128.png',
        },
    }),
    vite: () => ({
        plugins: [tailwindcss()],
    }),
});
