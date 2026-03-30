"use client";

import { useState, useRef, useCallback } from "react";
import { GA_EVENTS } from "@/lib/ga";

type KanjiMeaning = {
  kanji: string;
  meaning: string;
};

type DiagnoseResult = {
  seiAnalysis: {
    origin: string;
    history: string;
  };
  meiAnalysis: {
    kanjiMeanings: KanjiMeaning[];
  };
  combinedMeaning: string;
  worldEcho: string;
  message: string;
};

export default function Home() {
  const [sei, setSei] = useState("");
  const [mei, setMei] = useState("");
  const [result, setResult] = useState<DiagnoseResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState(0);
  const [saving, setSaving] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);

  const loadingMessages = [
    "名前の歴史をたどっています…",
    "漢字の成り立ちを紐解いています…",
    "あなただけの証明書を仕上げています…",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    setPhase(0);
    GA_EVENTS.DIAGNOSE_START();

    const interval = setInterval(() => {
      setPhase((prev) => Math.min(prev + 1, loadingMessages.length - 1));
    }, 2500);

    try {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sei, mei }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "エラーが発生しました");
      }

      const data = await res.json();
      setResult(data);
      GA_EVENTS.DIAGNOSE_COMPLETE();
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  // 証明書を画像として保存
  const handleSaveImage = useCallback(async () => {
    if (!certificateRef.current || saving) return;
    setSaving(true);
    GA_EVENTS.SHARE("save_image");

    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(certificateRef.current, {
        backgroundColor: "#faf8f5",
        scale: 2,
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `名前の証明書_${sei}${mei}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      alert("画像の保存に失敗しました。スクリーンショットをお試しください。");
    } finally {
      setSaving(false);
    }
  }, [sei, mei, saving]);

  return (
    <div className="flex flex-col min-h-full">
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 md:py-12">
        {/* ヘッダー */}
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide text-foreground mb-2 md:mb-3">
            名前の証明書
          </h1>
          <p className="text-sm md:text-base text-accent">
            自分の名前が、もっと好きになる
          </p>
        </div>

        {/* 入力フォーム */}
        {!result && !loading && (
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md bg-card-bg border border-border rounded-2xl p-6 md:p-8 shadow-sm"
          >
            <div className="flex gap-3 md:gap-4 mb-6">
              <div className="flex-1">
                <label
                  htmlFor="sei"
                  className="block text-sm mb-2 text-accent"
                >
                  姓
                </label>
                <input
                  id="sei"
                  type="text"
                  value={sei}
                  onChange={(e) => setSei(e.target.value)}
                  placeholder="山田"
                  className="w-full px-3 md:px-4 py-3 text-lg text-center border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-accent-light transition-shadow"
                  required
                  maxLength={10}
                  autoComplete="off"
                />
              </div>
              <div className="flex-1">
                <label
                  htmlFor="mei"
                  className="block text-sm mb-2 text-accent"
                >
                  名
                </label>
                <input
                  id="mei"
                  type="text"
                  value={mei}
                  onChange={(e) => setMei(e.target.value)}
                  placeholder="太郎"
                  className="w-full px-3 md:px-4 py-3 text-lg text-center border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-accent-light transition-shadow"
                  required
                  maxLength={10}
                  autoComplete="off"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-accent text-white rounded-lg text-lg font-medium hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
            >
              証明書をつくる
            </button>
            {error && (
              <p className="mt-4 text-red-600 text-sm text-center">{error}</p>
            )}
          </form>
        )}

        {/* ローディング（強化版） */}
        {loading && (
          <div className="w-full max-w-md text-center py-16">
            {/* 筆が描くアニメーション */}
            <div className="relative w-16 h-16 mx-auto mb-8">
              <div className="absolute inset-0 border-2 border-accent/30 rounded-full" />
              <div className="absolute inset-0 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              <div
                className="absolute inset-2 border-2 border-accent-light border-b-transparent rounded-full animate-spin"
                style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
              />
            </div>
            {/* 進捗バー */}
            <div className="w-48 h-1 bg-border rounded-full mx-auto mb-6 overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${((phase + 1) / loadingMessages.length) * 100}%` }}
              />
            </div>
            <p className="text-base md:text-lg text-accent transition-opacity duration-500">
              {loadingMessages[phase]}
            </p>
          </div>
        )}

        {/* 結果表示 */}
        {result && (
          <div className="w-full max-w-2xl space-y-6 md:space-y-8 animate-[fadeIn_0.8s_ease-in]">
            {/* 証明書本体（画像保存対象） */}
            <div ref={certificateRef} className="space-y-6 md:space-y-8">
              {/* 証明書ヘッダー */}
              <div className="text-center border-b border-border pb-6">
                <p className="text-xs md:text-sm text-accent mb-2 tracking-widest">
                  Certificate of Name
                </p>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-widest">
                  {sei} {mei}
                </h2>
              </div>

              {/* 苗字の由来 */}
              <section className="bg-card-bg border border-border rounded-2xl p-5 md:p-6">
                <h3 className="text-base md:text-lg font-bold mb-3 text-accent">
                  苗字の由来
                </h3>
                <p className="leading-relaxed text-sm md:text-base mb-3">
                  {result.seiAnalysis.origin}
                </p>
                <p className="leading-relaxed text-xs md:text-sm text-accent">
                  {result.seiAnalysis.history}
                </p>
              </section>

              {/* 漢字の意味 */}
              <section className="bg-card-bg border border-border rounded-2xl p-5 md:p-6">
                <h3 className="text-base md:text-lg font-bold mb-4 text-accent">
                  漢字のなりたち
                </h3>
                <div className="space-y-4">
                  {result.meiAnalysis.kanjiMeanings.map((k, i) => (
                    <div key={i} className="flex gap-3 md:gap-4 items-start">
                      <span className="text-2xl md:text-3xl font-bold min-w-[2rem] md:min-w-[2.5rem] text-center shrink-0">
                        {k.kanji}
                      </span>
                      <p className="leading-relaxed text-sm md:text-base pt-1">
                        {k.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 組み合わせの情景 */}
              <section className="bg-card-bg border border-border rounded-2xl p-5 md:p-6">
                <h3 className="text-base md:text-lg font-bold mb-3 text-accent">
                  名前が描く情景
                </h3>
                <p className="leading-relaxed text-sm md:text-base">
                  {result.combinedMeaning}
                </p>
              </section>

              {/* 世界での響き */}
              <section className="bg-card-bg border border-border rounded-2xl p-5 md:p-6">
                <h3 className="text-base md:text-lg font-bold mb-3 text-accent">
                  世界での響き
                </h3>
                <p className="leading-relaxed text-sm md:text-base">
                  {result.worldEcho}
                </p>
              </section>

              {/* メッセージ */}
              <section className="bg-card-bg border border-border rounded-2xl p-6 md:p-8 text-center">
                <h3 className="text-base md:text-lg font-bold mb-4 text-accent">
                  あなたへのメッセージ
                </h3>
                <p className="leading-relaxed text-base md:text-lg">
                  {result.message}
                </p>
              </section>
            </div>

            {/* アクションボタン群 */}
            <div className="space-y-4 pt-2">
              {/* 画像保存ボタン */}
              <div className="flex justify-center">
                <button
                  onClick={handleSaveImage}
                  disabled={saving}
                  className="flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-lg text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {saving ? "保存中…" : "画像として保存"}
                </button>
              </div>

              {/* シェアボタン */}
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    GA_EVENTS.SHARE("twitter");
                    const text = encodeURIComponent(
                      `「${sei} ${mei}」の名前の証明書をつくりました！\n自分の名前が、もっと好きになる。\n`
                    );
                    const url = encodeURIComponent(window.location.origin);
                    window.open(
                      `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#1DA1F2] text-white rounded-lg text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  ポストする
                </button>

                <button
                  onClick={() => {
                    GA_EVENTS.SHARE("line");
                    const text = encodeURIComponent(
                      `「${sei} ${mei}」の名前の証明書をつくりました！ 自分の名前が、もっと好きになる。 ${window.location.origin}`
                    );
                    window.open(
                      `https://social-plugins.line.me/lineit/share?text=${text}`,
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[#06C755] text-white rounded-lg text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                  </svg>
                  LINEで送る
                </button>
              </div>

              {/* もう一度 */}
              <div className="text-center pt-2">
                <button
                  onClick={() => {
                    GA_EVENTS.DIAGNOSE_RETRY();
                    setResult(null);
                    setSei("");
                    setMei("");
                  }}
                  className="px-8 py-3 border border-border rounded-lg text-accent hover:bg-card-bg active:scale-[0.98] transition-all cursor-pointer"
                >
                  もう一度つくる
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* フッター免責表示（LEGAL.md準拠） */}
      <footer className="text-center text-xs text-accent/70 py-6 px-4 border-t border-border space-y-1">
        <p>
          ※ 本サービスはAIによる情報を含むため、正確性を保証しません。
        </p>
        <p>
          ※ 五格診断は民間習俗のひとつであり、科学的根拠はありません。
        </p>
        <p>
          ※ 姓名由来・人口統計は目安であり、公式データではありません。
        </p>
        <p className="pt-2">
          <a href="/privacy" className="underline hover:text-accent">
            プライバシーポリシー
          </a>
        </p>
      </footer>
    </div>
  );
}
