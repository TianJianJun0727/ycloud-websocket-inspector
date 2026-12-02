import { RefreshCw, Settings, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { type MessageKey, t, languages, setLanguage, type Locale, type LanguagePreference } from '../../../i18n/index';
import { SEASON_DETAILS, THEME_OPTIONS, type ColorMode, type Season, type ThemePreference } from '../theme';

interface InspectorHeaderProps {
    locale: Locale;
    language: LanguagePreference;
    colorMode: ColorMode;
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

const COLOR_MODES: Array<{ value: ColorMode; label: MessageKey }> = [
    { value: 'system', label: 'system' },
    { value: 'light', label: 'light' },
    { value: 'dark', label: 'dark' },
];
const COLOR_MODE_LABELS: Record<ColorMode, MessageKey> = { light: 'light', dark: 'dark', system: 'system' };
const SCAN_INTERVAL_OPTIONS = [3000, 5000, 10000, 20000, 30000, 60000, 180000, 300000, 600000];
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
    const [currentDate, setCurrentDate] = useState(() => new Date());
    const settingsRef = useRef<HTMLDivElement | null>(null);
    const seasonDetails = SEASON_DETAILS[season];

    useEffect(() => {
        if (!settingsOpen) return;
        /** 点击设置区域之外时关闭浮层。 */
        const closeOnOutsideClick = (event: PointerEvent): void => {
            if (event.target instanceof Node && !settingsRef.current?.contains(event.target)) setSettingsOpen(false);
        };
        document.addEventListener('pointerdown', closeOnOutsideClick);
        return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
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

    /** 恢复界面的默认主题与数据展示偏好。 */
    const resetSettings = (): void => {
        setLanguage('auto');
        onThemeChange('auto');
        onColorModeChange('system');
        onHeartbeatMessagesChange('ping,pong,heartbeat');
        onHideHeartbeatChange(false);
        onMetadataChange(true);
        onScanIntervalChange(5000);
    };

    return (
        <header className="inspector-header">
            <div className="brand-lockup">
                <span className="brand-mark">
                    <img className="brand-logo-light" alt="YCloud" src="/assets/ycloud-logo-light.svg" />
                    <img className="brand-logo-dark" alt="" aria-hidden="true" src="/assets/ycloud-logo-dark.svg" />
                </span>
                <div>
                    <h1>{t('extensionName')}</h1>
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
                <span className="season-name">
                    <Sparkles size={14} />
                    {t(seasonDetails.label)} · {t(COLOR_MODE_LABELS[colorMode])}
                </span>
                <div className="settings-control" ref={settingsRef}>
                    <button
                        aria-label={t('displaySettings')}
                        className="icon-button"
                        data-tooltip={t('displaySettings')}
                        data-tooltip-align="end"
                        onClick={() => setSettingsOpen((open) => !open)}
                        title={t('displaySettings')}
                        type="button"
                    >
                        <Settings size={18} />
                    </button>
                    {settingsOpen && (
                        <div className="settings-popover" role="dialog" aria-label={t('displaySettings')}>
                            <div className="settings-heading">
                                <div>
                                    <strong>{t('displaySettings')}</strong>
                                </div>
                            </div>
                            <div className="settings-section">
                                <label htmlFor="inspector-language">{t('language')}</label>
                                <select
                                    id="inspector-language"
                                    className="heartbeat-input"
                                    value={language}
                                    onChange={(e) => setLanguage(e.target.value)}
                                >
                                    <option value="auto">{t('browserLanguage')}</option>
                                    {Object.entries(languages).map(([code, name]) => (
                                        <option key={code} value={code} lang={code}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                                <label>{t('appearance')}</label>
                                <div className="color-mode-control">
                                    {COLOR_MODES.map((option) => (
                                        <button
                                            className={colorMode === option.value ? 'is-active' : ''}
                                            key={option.value}
                                            onClick={() => onColorModeChange(option.value)}
                                            type="button"
                                        >
                                            {t(option.label)}
                                        </button>
                                    ))}
                                </div>
                                <label>{t('seasonalTheme')}</label>
                                <div className="season-mode-control">
                                    <button
                                        className={preference === 'auto' ? 'is-active' : ''}
                                        onClick={() => onThemeChange('auto')}
                                        type="button"
                                    >
                                        {t('automaticSeason')}
                                    </button>
                                    {THEME_OPTIONS.filter(({ value }) => value !== 'auto').map((option) => (
                                        <button
                                            className={preference === option.value ? 'is-active' : ''}
                                            key={option.value}
                                            onClick={() => onThemeChange(option.value)}
                                            type="button"
                                        >
                                            {t(option.label)}
                                        </button>
                                    ))}
                                </div>
                                <label htmlFor="scan-interval">{t('scanInterval')}</label>
                                <select
                                    className="heartbeat-input"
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
                                </select>
                            </div>
                            <div className="settings-section">
                                <strong className="settings-section-title">{t('messageDisplay')}</strong>
                                <label className="settings-check">
                                    <input
                                        checked={hideHeartbeat}
                                        onChange={(event) => onHideHeartbeatChange(event.target.checked)}
                                        type="checkbox"
                                    />
                                    {t('hideHeartbeat')}
                                </label>
                                {hideHeartbeat && (
                                    <>
                                        <label>{t('heartbeatValues')}</label>
                                        <input
                                            className="heartbeat-input"
                                            onChange={(event) => onHeartbeatMessagesChange(event.target.value)}
                                            placeholder="ping,pong,heartbeat"
                                            value={heartbeatMessages}
                                        />
                                    </>
                                )}
                                <label className="settings-check">
                                    <input
                                        checked={showMetadata}
                                        onChange={(event) => onMetadataChange(event.target.checked)}
                                        type="checkbox"
                                    />
                                    {t('showMetadata')}
                                </label>
                            </div>
                            <button className="reset-settings" onClick={resetSettings} type="button">
                                {t('restoreDefaults')}
                            </button>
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
