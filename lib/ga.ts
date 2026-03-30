// Google Analytics 4 イベント送信ユーティリティ
// 名前データは一切送信しない（LEGAL.md準拠）

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

type GAEvent = {
  action: string;
  category?: string;
  label?: string;
  value?: number;
};

export function sendGAEvent({ action, category, label, value }: GAEvent) {
  if (typeof window === "undefined" || !window.gtag) return;

  window.gtag("event", action, {
    event_category: category,
    event_label: label,
    value,
  });
}

// 定義済みイベント
export const GA_EVENTS = {
  /** 診断開始ボタン押下 */
  DIAGNOSE_START: () =>
    sendGAEvent({ action: "diagnose_start", category: "engagement" }),

  /** 診断完了（結果表示） */
  DIAGNOSE_COMPLETE: () =>
    sendGAEvent({ action: "diagnose_complete", category: "engagement" }),

  /** もう一度つくるボタン押下 */
  DIAGNOSE_RETRY: () =>
    sendGAEvent({ action: "diagnose_retry", category: "engagement" }),

  /** シェアボタン押下（名前データは送らない） */
  SHARE: (platform: string) =>
    sendGAEvent({
      action: "share",
      category: "engagement",
      label: platform,
    }),
} as const;
