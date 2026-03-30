// IP ベースのインメモリ Rate Limiter
// Vercel Serverless 環境では各インスタンスごとにメモリが独立するため、
// 完全な制御ではないが、単一ユーザーの連続リクエストは十分に防げる

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const store = new Map<string, RateLimitEntry>();

// 古いエントリを定期的にクリーンアップ（メモリリーク防止）
const CLEANUP_INTERVAL = 60 * 1000; // 1分
let lastCleanup = Date.now();

function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;

  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) {
      store.delete(key);
    }
  }
}

type RateLimitResult =
  | { success: true; remaining: number }
  | { success: false; remaining: 0; retryAfterSeconds: number };

export function rateLimit(
  ip: string,
  {
    maxRequests = 5,
    windowMs = 60 * 1000, // 1分
  } = {}
): RateLimitResult {
  cleanup();

  const now = Date.now();
  const entry = store.get(ip);

  // 新規 or ウィンドウ期限切れ → リセット
  if (!entry || entry.resetAt < now) {
    store.set(ip, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: maxRequests - 1 };
  }

  // ウィンドウ内
  entry.count += 1;

  if (entry.count > maxRequests) {
    const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
    return { success: false, remaining: 0, retryAfterSeconds };
  }

  return { success: true, remaining: maxRequests - entry.count };
}
