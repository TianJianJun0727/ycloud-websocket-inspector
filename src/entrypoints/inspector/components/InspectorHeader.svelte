<script lang="ts">
    import { Label } from '@/lib/components/ui/label';
    import { Input } from '@/lib/components/ui/input';
    import { Button } from '@/lib/components/ui/button';
    import * as Popover from '@/lib/components/ui/popover';
    import { Checkbox } from '@/lib/components/ui/checkbox';
    import * as RadioGroup from '@/lib/components/ui/radio-group';
    import * as Tabs from '@/lib/components/ui/tabs';
    import { onMount } from 'svelte';
    import {
        ArrowUpRight,
        BookOpen,
        CalendarDays,
        Check,
        Monitor,
        Moon,
        RefreshCw,
        RotateCcw,
        Settings,
        Sun,
        X,
    } from '@lucide/svelte';
    import { browser } from 'wxt/browser';

    import { version as buildVersion } from '../../../../package.json';
    import { type MessageKey, t, languages, setLanguage, type Locale, type LanguagePreference } from '../language';
    import { DEFAULT_DISPLAY_SETTINGS, DEFAULT_SCAN_INTERVAL_MS, SCAN_INTERVAL_OPTIONS } from '../settings';
    import { SEASON_DETAILS, SEASONS, type ColorMode, type Season, type ThemePreference } from '../theme';
    import * as NativeSelect from '@/lib/components/ui/native-select';

    interface InspectorHeaderProps {
        locale: Locale;
        language: LanguagePreference;
        colorMode: ColorMode;
        dark: boolean;
        heartbeatMessages: string;
        hideHeartbeat: boolean;
        preference: ThemePreference;
        scanIntervalMs: number;
        season: Season;
        scanning: boolean;
        showMetadata: boolean;
        onColorModeChange: (mode: ColorMode) => void;
        onHeartbeatMessagesChange: (value: string) => void;
        onHideHeartbeatChange: (selected: boolean) => void;
        onMetadataChange: (selected: boolean) => void;
        onScanIntervalChange: (intervalMs: number) => void;
        onThemeChange: (theme: ThemePreference) => void;
        onRescan: () => void;
    }

    const docsBaseUrl = 'https://github.com/TianJianJun0727/ycloud-websocket-inspector/blob/main';
    const extensionVersion = browser?.runtime?.getManifest?.().version ?? buildVersion;

    const COLOR_MODES: Array<{ value: ColorMode; label: MessageKey; icon: typeof Monitor }> = [
        { value: 'system', label: 'system', icon: Monitor },
        { value: 'light', label: 'light', icon: Sun },
        { value: 'dark', label: 'dark', icon: Moon },
    ];
    const SETTINGS_TABS = ['interfaceSettings', 'connectionSettings'] as const;
    type SettingsTab = (typeof SETTINGS_TABS)[number];
    const dateOptions = {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
    } as const;

    /** 展示产品标识、当前外观和真实生效的调试器设置。 */
    let {
        locale,
        language,
        colorMode,
        dark,
        heartbeatMessages,
        hideHeartbeat,
        preference,
        scanIntervalMs,
        season,
        scanning,
        showMetadata,
        onColorModeChange,
        onHeartbeatMessagesChange,
        onHideHeartbeatChange,
        onMetadataChange,
        onScanIntervalChange,
        onThemeChange,
        onRescan,
    }: InspectorHeaderProps = $props();
    let settingsOpen = $state(false);
    let settingsTab = $state.raw<SettingsTab>('interfaceSettings');
    let currentDate = $state.raw(new Date());
    let settingsRef = $state<HTMLDivElement | null>(null);
    let triggerRef = $state<HTMLButtonElement | null>(null);
    const seasonDetails = $derived(SEASON_DETAILS[season]);

    onMount(() => {
        /** 页面跨越日期或重新获得焦点时刷新本地日期。 */
        const refreshDate = (): void => {
            currentDate = new Date();
        };
        const timer = window.setInterval(refreshDate, 60 * 1000);
        document.addEventListener('visibilitychange', refreshDate);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', refreshDate);
        };
    });
    const interfaceTab = $derived(settingsTab === 'interfaceSettings');
    const hasChanges = $derived(
        interfaceTab
            ? preference !== 'auto' || colorMode !== 'system' || language !== 'auto'
            : (!import.meta.env.FIREFOX && scanIntervalMs !== DEFAULT_SCAN_INTERVAL_MS) ||
                  hideHeartbeat !== DEFAULT_DISPLAY_SETTINGS.hideHeartbeat ||
                  heartbeatMessages !== DEFAULT_DISPLAY_SETTINGS.heartbeatMessages ||
                  showMetadata !== DEFAULT_DISPLAY_SETTINGS.showMetadata,
    );
    const resetSettings = (): void => {
        if (interfaceTab) {
            setLanguage('auto');
            onThemeChange('auto');
            onColorModeChange('system');
        } else {
            if (!import.meta.env.FIREFOX && scanIntervalMs !== DEFAULT_SCAN_INTERVAL_MS)
                onScanIntervalChange(DEFAULT_SCAN_INTERVAL_MS);
            onHeartbeatMessagesChange(DEFAULT_DISPLAY_SETTINGS.heartbeatMessages);
            onHideHeartbeatChange(DEFAULT_DISPLAY_SETTINGS.hideHeartbeat);
            onMetadataChange(DEFAULT_DISPLAY_SETTINGS.showMetadata);
        }
    };
</script>

<header class="inspector-header">
    <div class="brand-lockup">
        <span class="brand-mark">
            <img class="brand-logo-light" alt="YCloud" src="/assets/ycloud-logo-light.svg" />
            <img class="brand-logo-dark" alt="" aria-hidden="true" src="/assets/ycloud-logo-dark.svg" />
        </span>
        <div>
            <div class="brand-title">
                <h1>{t('extensionName')}</h1>
                <a
                    class="brand-version doc-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={docsBaseUrl + '/CHANGELOG.md'}
                    title={t('changelog')}
                >
                    v{extensionVersion}
                    <span class="sr-only">· {t('changelog')}</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                </a>
            </div>
            <p>{t('tagline')}</p>
        </div>
    </div>
    <div class="season-almanac" aria-label={t('seasonalVerse')}>
        <time>{currentDate.toLocaleDateString(locale, dateOptions)}</time>
        <p>
            <span>{t(seasonDetails.poem[0])}</span>
            <span>{t(seasonDetails.poem[1])}</span>
        </p>
    </div>
    <div class="header-actions">
        <div
            class="settings-control"
            onfocusout={(event) => {
                if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
                    settingsOpen = false;
            }}
        >
            <Popover.Root bind:open={settingsOpen}>
                <Popover.Trigger bind:ref={triggerRef} class="appearance-trigger" title={t('settings')}>
                    <Settings size={16} aria-hidden="true" />
                    <span>{t('settings')}</span>
                    <span class="settings-summary">
                        {#if dark}<Moon size={13} />{:else}<Sun size={13} />{/if}
                        {t(seasonDetails.label)} · {t(dark ? 'dark' : 'light')}
                    </span>
                </Popover.Trigger>
                <Popover.Content
                    bind:ref={settingsRef}
                    class="settings-popover"
                    aria-labelledby="settings-title"
                    onCloseAutoFocus={(event) => {
                        const focused = document.activeElement;
                        if (focused && focused !== document.body && !settingsRef?.contains(focused))
                            event.preventDefault();
                    }}
                    onOpenAutoFocus={(event) => {
                        event.preventDefault();
                        settingsRef
                            ?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')
                            ?.focus({ preventScroll: true });
                    }}
                >
                    <div class="settings-heading">
                        <h2 id="settings-title">{t('settings')}</h2>
                        <Button
                            class="settings-dismiss"
                            type="button"
                            aria-label={t('closeSettings')}
                            onclick={() => {
                                settingsOpen = false;
                                triggerRef?.focus();
                            }}
                        >
                            <X size={17} />
                        </Button>
                    </div>
                    <Tabs.Root bind:value={settingsTab}>
                        <Tabs.List aria-labelledby="settings-title" class="settings-tabs">
                            {#each SETTINGS_TABS as tab (tab)}<Tabs.Trigger value={tab}>{t(tab)}</Tabs.Trigger>{/each}
                        </Tabs.List>
                        <Tabs.Content class="settings-content" value="interfaceSettings">
                            <fieldset class="appearance-group">
                                <legend>{t('appearance')}</legend>
                                <RadioGroup.Root
                                    class="color-mode-control"
                                    value={colorMode}
                                    onValueChange={(value) => onColorModeChange(value as typeof colorMode)}
                                >
                                    {#each COLOR_MODES as { value, label, icon: Icon } (value)}<RadioGroup.Item
                                            {value}
                                            class="appearance-choice"
                                        >
                                            <Icon size={15} aria-hidden="true" />
                                            {t(label)}
                                        </RadioGroup.Item>{/each}
                                </RadioGroup.Root>
                            </fieldset>
                            <fieldset class="appearance-group">
                                <legend>{t('seasonalTheme')}</legend>
                                <RadioGroup.Root
                                    class="season-mode-control"
                                    value={preference}
                                    onValueChange={(value) => onThemeChange(value as typeof preference)}
                                >
                                    {#each ['auto', ...SEASONS] as const as value (value)}<RadioGroup.Item
                                            {value}
                                            class="appearance-choice season-choice"
                                        >
                                            {#if value === 'auto'}<span class="season-auto-preview" aria-hidden="true">
                                                    <CalendarDays size={20} />
                                                </span>{:else}<img
                                                    src={'/assets/theme-' + value + '.jpg'}
                                                    alt=""
                                                />{/if}
                                            <span>
                                                {t(value === 'auto' ? 'automaticSeason' : SEASON_DETAILS[value].label)}
                                            </span>
                                            {#if preference === value}<Check
                                                    class="season-check"
                                                    size={16}
                                                    aria-hidden="true"
                                                />{/if}
                                        </RadioGroup.Item>{/each}
                                </RadioGroup.Root>
                            </fieldset>
                            <div class="settings-field">
                                <Label for="inspector-language">{t('language')}</Label>
                                <NativeSelect.Root
                                    id="inspector-language"
                                    class="settings-input"
                                    value={language}
                                    onchange={(e) => setLanguage(e.currentTarget.value)}
                                >
                                    <NativeSelect.Option value="auto">{t('browserLanguage')}</NativeSelect.Option>
                                    {#each Object.entries(languages) as [code, name] (code)}<NativeSelect.Option
                                            value={code}
                                            lang={code}
                                        >
                                            {name}
                                        </NativeSelect.Option>{/each}
                                </NativeSelect.Root>
                            </div>
                        </Tabs.Content><Tabs.Content class="settings-content" value="connectionSettings">
                            {#if !import.meta.env.FIREFOX}<div class="settings-field">
                                    <Label for="scan-interval">{t('scanInterval')}</Label>
                                    <NativeSelect.Root
                                        class="settings-input"
                                        id="scan-interval"
                                        onchange={(event) => onScanIntervalChange(Number(event.currentTarget.value))}
                                        value={scanIntervalMs}
                                    >
                                        {#each SCAN_INTERVAL_OPTIONS as ms (ms)}<NativeSelect.Option value={ms}>
                                                {new Intl.NumberFormat(locale, {
                                                    style: 'unit',
                                                    unit: ms < 60000 ? 'second' : 'minute',
                                                    unitDisplay: 'long',
                                                }).format(ms < 60000 ? ms / 1000 : ms / 60000)}
                                            </NativeSelect.Option>{/each}
                                    </NativeSelect.Root>
                                </div>{/if}
                            <fieldset class="appearance-group message-options">
                                <legend>{t('messageDisplay')}</legend>
                                <Label for="hideHeartbeat" class="settings-check">
                                    <Checkbox
                                        checked={hideHeartbeat}
                                        onCheckedChange={onHideHeartbeatChange}
                                        id="hideHeartbeat"
                                    />
                                    {t('hideHeartbeat')}
                                </Label>
                                {#if hideHeartbeat}<div class="heartbeat-values">
                                        <Label for="heartbeat-values">{t('heartbeatValues')}</Label>
                                        <Input
                                            id="heartbeat-values"
                                            class="settings-input"
                                            oninput={(event) => onHeartbeatMessagesChange(event.currentTarget.value)}
                                            placeholder="ping,pong,heartbeat"
                                            value={heartbeatMessages}
                                        />
                                    </div>{/if}
                                <Label for="showMetadata" class="settings-check">
                                    <Checkbox
                                        checked={showMetadata}
                                        onCheckedChange={onMetadataChange}
                                        id="showMetadata"
                                    />
                                    {t('showMetadata')}
                                </Label>
                            </fieldset>
                        </Tabs.Content>
                    </Tabs.Root>
                    <div class="settings-footer">
                        <Button class="reset-settings" onclick={resetSettings} disabled={!hasChanges} type="button">
                            <RotateCcw size={14} />
                            {t('resetSection')}
                        </Button>
                        <a
                            class="doc-link guide-link"
                            href={docsBaseUrl + '/README.md'}
                            hreflang="zh-CN"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <BookOpen size={14} aria-hidden="true" />
                            {t('userGuide')}
                        </a>
                    </div>
                </Popover.Content>
            </Popover.Root>
        </div>
        <Button
            aria-busy={scanning}
            aria-label={scanning ? t('rescanning') : t('rescan')}
            class={`icon-button${scanning ? ' is-scanning' : ''}`}
            data-tooltip={scanning ? t('rescanning') : t('rescan')}
            data-tooltip-align="end"
            disabled={scanning}
            onclick={onRescan}
            title={scanning ? t('rescanning') : t('rescan')}
            type="button"
        >
            <RefreshCw size={18} />
        </Button>
    </div>
</header>
