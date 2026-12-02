import type { MessageKey } from '../../i18n';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type ThemePreference = 'auto' | Season;
export type ColorMode = 'system' | 'light' | 'dark';

export const SEASON_DETAILS: Record<Season, { label: MessageKey; poem: readonly [MessageKey, MessageKey] }> = {
    spring: { label: 'spring', poem: ['springVerse1', 'springVerse2'] },
    summer: { label: 'summer', poem: ['summerVerse1', 'summerVerse2'] },
    autumn: { label: 'autumn', poem: ['autumnVerse1', 'autumnVerse2'] },
    winter: { label: 'winter', poem: ['winterVerse1', 'winterVerse2'] },
};

export const THEME_OPTIONS: Array<{ value: ThemePreference; label: MessageKey; description: string }> = [
    { value: 'auto', label: 'automaticSeason', description: '按本地月份流转' },
    { value: 'spring', label: SEASON_DETAILS.spring.label, description: '三月至五月' },
    { value: 'summer', label: SEASON_DETAILS.summer.label, description: '六月至八月' },
    { value: 'autumn', label: SEASON_DETAILS.autumn.label, description: '九月至十一月' },
    { value: 'winter', label: SEASON_DETAILS.winter.label, description: '十二月至二月' },
];

/** 根据电脑本地月份返回当前季节。 */
export const resolveLocalSeason = (date = new Date()): Season => {
    const month = date.getMonth() + 1;
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'summer';
    if (month >= 9 && month <= 11) return 'autumn';
    return 'winter';
};

/** 将用户偏好解析为最终展示的季节。 */
export const resolveThemeSeason = (preference: ThemePreference): Season =>
    preference === 'auto' ? resolveLocalSeason() : preference;

/** 根据显式偏好或电脑系统设置判断是否启用暗色外观。 */
export const resolveDarkMode = (mode: ColorMode): boolean =>
    mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
