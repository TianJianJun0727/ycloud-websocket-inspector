import type { WebSocketTargetType } from '../types/capture';

/** 只接受浏览器报告为可监听的 CDP 目标类型。 */
export const resolveWebSocketTargetType = (type: string): WebSocketTargetType | null =>
    type === 'page' || type === 'worker' || type === 'shared_worker' ? type : null;
