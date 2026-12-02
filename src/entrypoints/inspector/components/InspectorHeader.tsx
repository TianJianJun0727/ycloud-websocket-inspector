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
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { browser } from 'wxt/browser';

import { version as buildVersion } from '../../../../package.json';
import { type MessageKey, t, languages, setLanguage, type Locale, type LanguagePreference } from '../../../i18n/index';
import { DEFAULT_DISPLAY_SETTINGS, DEFAULT_SCAN_INTERVAL_MS, SCAN_INTERVAL_OPTIONS } from '../settings';
import { SEASON_DETAILS, SEASONS, type ColorMode, type Season, type ThemePreference } from '../theme';
import { InspectorSelect } from './InspectorSelect';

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
export const InspectorHeader = ({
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
}: InspectorHeaderProps) => {
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [settingsTab, setSettingsTab] = useState<SettingsTab>('interfaceSettings');
    const [currentDate, setCurrentDate] = useState(() => new Date());
    const settingsRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const seasonDetails = SEASON_DETAILS[season];

    useEffect(() => {
        if (!settingsOpen) return;
        settingsRef.current
            ?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')
            ?.focus({ preventScroll: true });
        /** 点击设置区域之外时关闭浮层。 */
        const closeOnOutsideClick = (event: PointerEvent): void => {
            if (event.target instanceof Node && !settingsRef.current?.contains(event.target)) setSettingsOpen(false);
        };
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setSettingsOpen(false);
            triggerRef.current?.focus();
        };
        document.addEventListener('pointerdown', closeOnOutsideClick);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOnOutsideClick);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [settingsOpen]);

    useEffect(() => {
        /** 页面跨越日期或重新获得焦点时刷新本地日期。 */
        const refreshDate = (): void => setCurrentDate(new Date());
        const timer = window.setInterval(refreshDate, 60 * 1000);
        document.addEventListener('visibilitychange', refreshDate);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', refreshDate);
        };
    }, []);

    const interfaceTab = settingsTab === 'interfaceSettings';
    const hasChanges = interfaceTab
        ? preference !== 'auto' || colorMode !== 'system' || language !== 'auto'
        : (!import.meta.env.FIREFOX && scanIntervalMs !== DEFAULT_SCAN_INTERVAL_MS) ||
          hideHeartbeat !== DEFAULT_DISPLAY_SETTINGS.hideHeartbeat ||
          heartbeatMessages !== DEFAULT_DISPLAY_SETTINGS.heartbeatMessages ||
          showMetadata !== DEFAULT_DISPLAY_SETTINGS.showMetadata;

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

    return (
        <header className="inspector-header">
            <div className="brand-lockup">
                <span className="brand-mark">
                    <img className="brand-logo-light" alt="YCloud" src="/assets/ycloud-logo-light.svg" />
                    <img className="brand-logo-dark" alt="" aria-hidden="true" src="/assets/ycloud-logo-dark.svg" />
                </span>
                <div>
                    <div className="brand-title">
                        <h1>{t('extensionName')}</h1>
                        <a
                            className="brand-version doc-link"
                            target="_blank"
                            rel="noopener noreferrer"
                            href={docsBaseUrl + '/CHANGELOG.md'}
                            title={t('changelog')}
                        >
                            v{extensionVersion}
                            <span className="sr-only"> · {t('changelog')}</span>
                            <ArrowUpRight size={12} aria-hidden="true" />
                        </a>
                    </div>
                    <p>{t('tagline')}</p>
                </div>
            </div>
            <div className="season-almanac" aria-label={t('seasonalVerse')}>
                <time>{currentDate.toLocaleDateString(locale, dateOptions)}</time>
                <p>
                    <span>{t(seasonDetails.poem[0])}</span>
                    <span>{t(seasonDetails.poem[1])}</span>
                </p>
            </div>
            <div className="header-actions">
                <div
                    className="settings-control"
                    ref={settingsRef}
                    onBlur={(event) => {
                        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
                            setSettingsOpen(false);
                    }}
                >
                    <button
                        ref={triggerRef}
                        type="button"
                        className="appearance-trigger"
                        title={t('settings')}
                        aria-haspopup="dialog"
                        aria-expanded={settingsOpen}
                        aria-controls={settingsOpen ? 'display-settings' : undefined}
                        onClick={() => setSettingsOpen((open) => !open)}
                    >
                        <Settings size={16} aria-hidden="true" />
                        <span>{t('settings')}</span>
                        <span className="settings-summary">
                            {dark ? <Moon size={13} /> : <Sun size={13} />}
                            {t(seasonDetails.label)} · {t(dark ? 'dark' : 'light')}
                        </span>
                    </button>
                    {settingsOpen && (
                        <div
                            className="settings-popover"
                            id="display-settings"
                            role="dialog"
                            aria-labelledby="settings-title"
                        >
                            <div className="settings-heading">
                                <h2 id="settings-title">{t('settings')}</h2>
                                <button
                                    className="settings-dismiss"
                                    type="button"
                                    aria-label={t('closeSettings')}
                                    onClick={() => {
                                        setSettingsOpen(false);
                                        triggerRef.current?.focus();
                                    }}
                                >
                                    <X size={17} />
                                </button>
                            </div>
                            <div
                                role="tablist"
                                aria-orientation="horizontal"
                                aria-labelledby="settings-title"
                                className="settings-tabs"
                            >
                                {SETTINGS_TABS.map((tab, index) => (
                                    <button
                                        key={tab}
                                        type="button"
                                        role="tab"
                                        id={'tab-' + tab}
                                        aria-selected={settingsTab === tab}
                                        aria-controls={'panel-' + tab}
                                        tabIndex={settingsTab === tab ? 0 : -1}
                                        onClick={() => setSettingsTab(tab)}
                                        onKeyDown={(event) => {
                                            let next: SettingsTab;
                                            switch (event.key) {
                                                case 'Home':
                                                    next = SETTINGS_TABS[0];
                                                    break;
                                                case 'End':
                                                    next = SETTINGS_TABS[1];
                                                    break;
                                                case 'ArrowLeft':
                                                case 'ArrowRight':
                                                    next = SETTINGS_TABS[1 - index]!;
                                                    break;
                                                default:
                                                    return;
                                            }
                                            event.preventDefault();
                                            setSettingsTab(next);
                                            document.getElementById('tab-' + next)?.focus();
                                        }}
                                    >
                                        {t(tab)}
                                    </button>
                                ))}
                            </div>
                            <div
                                role="tabpanel"
                                className="settings-content"
                                id="panel-interfaceSettings"
                                aria-labelledby="tab-interfaceSettings"
                                hidden={!interfaceTab}
                            >
                                <fieldset className="appearance-group">
                                    <legend>{t('appearance')}</legend>
                                    <div className="color-mode-control">
                                        {COLOR_MODES.map(({ value, label, icon: Icon }) => (
                                            <label key={value} className="appearance-choice">
                                                <input
                                                    type="radio"
                                                    name="color-mode"
                                                    value={value}
                                                    checked={colorMode === value}
                                                    onChange={() => onColorModeChange(value)}
                                                />
                                                <Icon size={15} aria-hidden="true" />
                                                {t(label)}
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                                <fieldset className="appearance-group">
                                    <legend>{t('seasonalTheme')}</legend>
                                    <div className="season-mode-control">
                                        {(['auto', ...SEASONS] as const).map((value) => (
                                            <label key={value} className="appearance-choice season-choice">
                                                <input
                                                    type="radio"
                                                    name="season"
                                                    value={value}
                                                    checked={preference === value}
                                                    onChange={() => onThemeChange(value)}
                                                />
                                                {value === 'auto' ? (
                                                    <span className="season-auto-preview" aria-hidden="true">
                                                        <CalendarDays size={20} />
                                                    </span>
                                                ) : (
                                                    <img src={'/assets/theme-' + value + '.jpg'} alt="" />
                                                )}
                                                <span>
                                                    {t(
                                                        value === 'auto'
                                                            ? 'automaticSeason'
                                                            : SEASON_DETAILS[value].label,
                                                    )}
                                                </span>
                                                {preference === value && (
                                                    <Check className="season-check" size={16} aria-hidden="true" />
                                                )}
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                                <div className="settings-field">
                                    <label htmlFor="inspector-language">{t('language')}</label>
                                    <InspectorSelect
                                        id="inspector-language"
                                        className="settings-input"
                                        value={language}
                                        onChange={(e) => setLanguage(e.target.value)}
                                    >
                                        <option value="auto">{t('browserLanguage')}</option>
                                        {Object.entries(languages).map(([code, name]) => (
                                            <option key={code} value={code} lang={code}>
                                                {name}
                                            </option>
                                        ))}
                                    </InspectorSelect>
                                </div>
                            </div>
                            <div
                                role="tabpanel"
                                className="settings-content"
                                id="panel-connectionSettings"
                                aria-labelledby="tab-connectionSettings"
                                hidden={interfaceTab}
                            >
                                {!import.meta.env.FIREFOX && (
                                    <div className="settings-field">
                                        <label htmlFor="scan-interval">{t('scanInterval')}</label>
                                        <InspectorSelect
                                            className="settings-input"
                                            id="scan-interval"
                                            onChange={(event) => onScanIntervalChange(Number(event.target.value))}
                                            value={scanIntervalMs}
                                        >
                                            {SCAN_INTERVAL_OPTIONS.map((ms) => (
                                                <option key={ms} value={ms}>
                                                    {new Intl.NumberFormat(locale, {
                                                        style: 'unit',
                                                        unit: ms < 60000 ? 'second' : 'minute',
                                                        unitDisplay: 'long',
                                                    }).format(ms < 60000 ? ms / 1000 : ms / 60000)}
                                                </option>
                                            ))}
                                        </InspectorSelect>
                                    </div>
                                )}
                                <fieldset className="appearance-group message-options">
                                    <legend>{t('messageDisplay')}</legend>
                                    <label className="settings-check">
                                        <input
                                            checked={hideHeartbeat}
                                            onChange={(event) => onHideHeartbeatChange(event.target.checked)}
                                            type="checkbox"
                                        />
                                        {t('hideHeartbeat')}
                                    </label>
                                    {hideHeartbeat && (
                                        <div className="heartbeat-values">
                                            <label htmlFor="heartbeat-values">{t('heartbeatValues')}</label>
                                            <input
                                                id="heartbeat-values"
                                                className="settings-input"
                                                onChange={(event) => onHeartbeatMessagesChange(event.target.value)}
                                                placeholder="ping,pong,heartbeat"
                                                value={heartbeatMessages}
                                            />
                                        </div>
                                    )}
                                    <label className="settings-check">
                                        <input
                                            checked={showMetadata}
                                            onChange={(event) => onMetadataChange(event.target.checked)}
                                            type="checkbox"
                                        />
                                        {t('showMetadata')}
                                    </label>
                                </fieldset>
                            </div>
                            <div className="settings-footer">
                                <button
                                    className="reset-settings"
                                    onClick={resetSettings}
                                    disabled={!hasChanges}
                                    type="button"
                                >
                                    <RotateCcw size={14} /> {t('resetSection')}
                                </button>
                                <a
                                    className="doc-link guide-link"
                                    href={docsBaseUrl + '/README.md'}
                                    hrefLang="zh-CN"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <BookOpen size={14} aria-hidden="true" />
                                    {t('userGuide')}
                                </a>
                            </div>
                        </div>
                    )}
                </div>
                <button
                    aria-busy={scanning}
                    aria-label={scanning ? t('rescanning') : t('rescan')}
                    className={`icon-button${scanning ? ' is-scanning' : ''}`}
                    data-tooltip={scanning ? t('rescanning') : t('rescan')}
                    data-tooltip-align="end"
                    disabled={scanning}
                    onClick={onRescan}
                    title={scanning ? t('rescanning') : t('rescan')}
                    type="button"
                >
                    <RefreshCw size={18} />
                </button>
            </div>
        </header>
    );
};
