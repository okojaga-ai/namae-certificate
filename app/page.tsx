"use client";

import { useState, useRef, useCallback } from "react";
import { GA_EVENTS } from "@/lib/ga";
import { calcKaku, type KakuResult } from "@/lib/strokeCount";

/* ===== 型定義 ===== */
type KanjiMeaning = {
  kanji: string;
  reading: string;
  meaning: string;
  origin: string;
};

type KakuStory = {
  label: string;
  value: number;
  headline: string;
  description: string;
};

type GlobalResonance = {
  language: string;
  type: string;
  word: string;
  meaning: string;
};

type Scenery = {
  scene: string;
  description: string;
};

type DiagnoseResult = {
  surnameOrigin: {
    history: string;
    type: string;
    population: string;
  };
  oldSurnameOrigin: {
    history: string;
    type: string;
    population: string;
  } | null;
  kanjiMeanings: KanjiMeaning[];
  combinedMeaning: string;
  kakuStories: KakuStory[];
  globalResonance: GlobalResonance[];
  sceneries: Scenery[];
  parentConnection: {
    hasConnection: boolean;
    connections: { insight: string }[];
  };
  personalMessage: string;
  birthdayContext: string;
};

/* ===== 年リスト生成 ===== */
const currentYear = new Date().getFullYear();
const years = Array.from({ length: 120 }, (_, i) => currentYear - i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);
const days = Array.from({ length: 31 }, (_, i) => i + 1);

/* ===== SVGツリー図コンポーネント ===== */
function KakuTree({
  sur,
  giv,
  kaku,
  stories,
}: {
  sur: string;
  giv: string;
  kaku: KakuResult;
  stories: KakuStory[];
}) {
  const chars = [...sur, ...giv];
  const strokes = [...kaku.sc, ...kaku.gc];
  const surLen = sur.length;

  const getStory = (label: string) =>
    stories.find((s) => s.label === label);

  const boxH = 44;
  const gap = 6;
  const startY = 40;
  const totalChars = chars.length;
  const contentH = totalChars * (boxH + gap);
  const svgH = contentH + 140;

  return (
    <svg
      viewBox={`0 0 480 ${svgH}`}
      className="w-full max-w-[480px] mx-auto"
      style={{ fontFamily: "'Noto Serif JP', serif" }}
    >
      {/* 中央：漢字と画数 */}
      {chars.map((c, i) => {
        const y = startY + i * (boxH + gap);
        const isSur = i < surLen;
        return (
          <g key={i}>
            <rect
              x={170}
              y={y}
              width={140}
              height={boxH}
              rx={8}
              fill={isSur ? "#FDF5E4" : "#F5F0E8"}
              stroke="#E2D5BC"
              strokeWidth={1}
            />
            <text
              x={210}
              y={y + 29}
              fontSize={20}
              fontWeight={600}
              fill="#1A0A00"
            >
              {c}
            </text>
            <text
              x={280}
              y={y + 28}
              fontSize={13}
              fill="#6A5A4A"
            >
              {strokes[i]}画
            </text>
            {i === surLen - 1 && (
              <line
                x1={170}
                y1={y + boxH + 3}
                x2={310}
                y2={y + boxH + 3}
                stroke="#C4973A"
                strokeWidth={1}
                strokeDasharray="4 3"
              />
            )}
          </g>
        );
      })}

      {/* 右側：天格・人格・地格 */}
      {[
        { label: "天格", value: kaku.ten, y: startY },
        {
          label: "人格",
          value: kaku.jin,
          y: startY + (surLen - 1) * (boxH + gap),
        },
        {
          label: "地格",
          value: kaku.chi,
          y: startY + surLen * (boxH + gap),
        },
      ].map((item, i) => {
        const story = getStory(item.label);
        return (
          <g key={`r-${i}`}>
            <line
              x1={310}
              y1={item.y + boxH / 2}
              x2={330}
              y2={item.y + boxH / 2}
              stroke="#C4973A"
              strokeWidth={1}
            />
            <rect
              x={330}
              y={item.y}
              width={140}
              height={boxH}
              rx={8}
              fill="none"
              stroke="#C4973A"
              strokeWidth={1}
            />
            <text
              x={340}
              y={item.y + 18}
              fontSize={10}
              fill="#C4973A"
              fontWeight={600}
            >
              {item.label}
            </text>
            <text
              x={340}
              y={item.y + 35}
              fontSize={14}
              fill="#1A0A00"
              fontWeight={600}
            >
              {item.value}画
            </text>
            {story && (
              <text
                x={390}
                y={item.y + 35}
                fontSize={10}
                fill="#6A5A4A"
              >
                {story.headline}
              </text>
            )}
          </g>
        );
      })}

      {/* 左側：外格 */}
      {(() => {
        const story = getStory("外格");
        const y = startY + Math.floor(totalChars / 2) * (boxH + gap);
        return (
          <g>
            <line
              x1={170}
              y1={y + boxH / 2}
              x2={150}
              y2={y + boxH / 2}
              stroke="#C4973A"
              strokeWidth={1}
              strokeDasharray="4 3"
            />
            <rect
              x={10}
              y={y}
              width={140}
              height={boxH}
              rx={8}
              fill="none"
              stroke="#C4973A"
              strokeWidth={1}
              strokeDasharray="4 3"
            />
            <text
              x={20}
              y={y + 18}
              fontSize={10}
              fill="#C4973A"
              fontWeight={600}
            >
              外格
            </text>
            <text
              x={20}
              y={y + 35}
              fontSize={14}
              fill="#1A0A00"
              fontWeight={600}
            >
              {kaku.gai}画
            </text>
            {story && (
              <text
                x={70}
                y={y + 35}
                fontSize={10}
                fill="#6A5A4A"
              >
                {story.headline}
              </text>
            )}
          </g>
        );
      })()}

      {/* 下部：総格 */}
      {(() => {
        const y = startY + contentH + 20;
        const story = getStory("総格");
        return (
          <g>
            <line
              x1={240}
              y1={startY + contentH}
              x2={240}
              y2={y}
              stroke="#C4973A"
              strokeWidth={1}
            />
            <rect
              x={120}
              y={y}
              width={240}
              height={52}
              rx={10}
              fill="none"
              stroke="#C4973A"
              strokeWidth={1.5}
            />
            <text
              x={140}
              y={y + 20}
              fontSize={11}
              fill="#C4973A"
              fontWeight={600}
            >
              総格
            </text>
            <text
              x={180}
              y={y + 20}
              fontSize={16}
              fill="#1A0A00"
              fontWeight={600}
            >
              {kaku.so}画
            </text>
            {story && (
              <text
                x={140}
                y={y + 42}
                fontSize={11}
                fill="#6A5A4A"
              >
                {story.headline} — {story.description.slice(0, 20)}…
              </text>
            )}
          </g>
        );
      })()}
    </svg>
  );
}

/* ===== メインコンポーネント ===== */
export default function Home() {
  // 入力状態
  const [sur, setSur] = useState("");
  const [giv, setGiv] = useState("");
  const [surRead, setSurRead] = useState("");
  const [givRead, setGivRead] = useState("");
  const [oldSur, setOldSur] = useState("");
  const [oldRead, setOldRead] = useState("");
  const [byear, setByear] = useState("");
  const [bmonth, setBmonth] = useState("");
  const [bday, setBday] = useState("");
  const [p1Sur, setP1Sur] = useState("");
  const [p1Giv, setP1Giv] = useState("");
  const [p1r, setP1r] = useState("父");
  const [p2Sur, setP2Sur] = useState("");
  const [p2Giv, setP2Giv] = useState("");
  const [p2r, setP2r] = useState("母");

  // UI状態
  const [result, setResult] = useState<DiagnoseResult | null>(null);
  const [kaku, setKaku] = useState<KakuResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);

  const canSubmit = sur.trim().length > 0 && giv.trim().length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");
    setResult(null);
    setLoading(true);
    GA_EVENTS.DIAGNOSE_START();

    try {
      // 五格をフロントで計算
      const kakuResult = calcKaku(sur, giv);
      setKaku(kakuResult);

      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sur, giv, surRead, givRead, oldSur, oldRead,
          byear, bmonth, bday,
          p1Sur, p1Giv, p1r, p2Sur, p2Giv, p2r,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "エラーが発生しました");
      }

      const data = await res.json();
      // 五格の数値はフロント計算値で上書き
      if (data.kakuStories) {
        const kakuMap: Record<string, number> = {
          "総格": kakuResult.so,
          "天格": kakuResult.ten,
          "人格": kakuResult.jin,
          "地格": kakuResult.chi,
          "外格": kakuResult.gai,
        };
        data.kakuStories = data.kakuStories.map((s: KakuStory) => ({
          ...s,
          value: kakuMap[s.label] ?? s.value,
        }));
      }
      setResult(data);
      GA_EVENTS.DIAGNOSE_COMPLETE();
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveImage = useCallback(async () => {
    if (!certificateRef.current || saving) return;
    setSaving(true);
    GA_EVENTS.SHARE("save_image");
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(certificateRef.current, {
        backgroundColor: "#FAF6EE",
        scale: 2,
        useCORS: true,
      });
      const link = document.createElement("a");
      link.download = `名前の証明書_${sur}${giv}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      alert("画像の保存に失敗しました。スクリーンショットをお試しください。");
    } finally {
      setSaving(false);
    }
  }, [sur, giv, saving]);

  const handleReset = () => {
    GA_EVENTS.DIAGNOSE_RETRY();
    setResult(null);
    setKaku(null);
    setError("");
  };

  /* ===== 画面1：入力 ===== */
  if (!loading && !result) {
    return (
      <div className="flex flex-col min-h-full">
        <main className="flex-1 flex flex-col items-center px-4 py-8 md:py-14">
          {/* ヘッダー */}
          <div className="text-center mb-8 md:mb-10">
            <p
              className="text-[11px] tracking-[6px] mb-3"
              style={{ color: "var(--gold)", fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
            >
              Certificate of Your Name
            </p>
            <h1 className="text-[28px] font-semibold tracking-wide" style={{ color: "var(--ink)" }}>
              名前の証明書
            </h1>
            <p className="mt-4 text-[13px] leading-[2.1] max-w-sm mx-auto" style={{ color: "var(--ink3)" }}>
              生まれた日に誰かが選んだ、あなただけの名前。
              <br />
              その漢字に込められた想いを、今こそ知る時。
            </p>
          </div>

          <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-5">
            {/* カード1: お名前 */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--ink2)" }}>
                あなたのお名前
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>姓（漢字）</label>
                  <input type="text" value={sur} onChange={(e) => setSur(e.target.value)} placeholder="山田" required maxLength={10} autoComplete="off" />
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>名（漢字）</label>
                  <input type="text" value={giv} onChange={(e) => setGiv(e.target.value)} placeholder="太郎" required maxLength={10} autoComplete="off" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>姓の読み（ひらがな）</label>
                  <input type="text" value={surRead} onChange={(e) => setSurRead(e.target.value)} placeholder="やまだ" maxLength={20} autoComplete="off" />
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>名の読み（ひらがな）</label>
                  <input type="text" value={givRead} onChange={(e) => setGivRead(e.target.value)} placeholder="たろう" maxLength={20} autoComplete="off" />
                </div>
              </div>
            </div>

            {/* カード2: 旧姓 */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-1" style={{ color: "var(--ink2)" }}>
                旧姓<span className="text-[11px] font-normal ml-2" style={{ color: "var(--ink3)" }}>任意</span>
              </h2>
              <p className="text-[11px] mb-3" style={{ color: "var(--ink3)" }}>
                結婚・養子縁組などで苗字が変わった方へ
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>旧姓（漢字）</label>
                  <input type="text" value={oldSur} onChange={(e) => setOldSur(e.target.value)} placeholder="鈴木" maxLength={10} autoComplete="off" />
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>読み方</label>
                  <input type="text" value={oldRead} onChange={(e) => setOldRead(e.target.value)} placeholder="すずき" maxLength={20} autoComplete="off" />
                </div>
              </div>
            </div>

            {/* カード3: 生年月日 */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-1" style={{ color: "var(--ink2)" }}>
                生年月日<span className="text-[11px] font-normal ml-2" style={{ color: "var(--ink3)" }}>任意</span>
              </h2>
              <p className="text-[11px] mb-3" style={{ color: "var(--ink3)" }}>
                命名された時代の背景をメッセージに織り込みます
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>年</label>
                  <select value={byear} onChange={(e) => setByear(e.target.value)}>
                    <option value="">---</option>
                    {years.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>月</label>
                  <select value={bmonth} onChange={(e) => setBmonth(e.target.value)}>
                    <option value="">---</option>
                    {months.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>日</label>
                  <select value={bday} onChange={(e) => setBday(e.target.value)}>
                    <option value="">---</option>
                    {days.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* カード4: 親の名前 */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-1" style={{ color: "var(--ink2)" }}>
                親の名前<span className="text-[11px] font-normal ml-2" style={{ color: "var(--ink3)" }}>任意</span>
              </h2>
              <p className="text-[11px] mb-3" style={{ color: "var(--ink3)" }}>
                親子の名前のつながりを発見できます
              </p>
              {/* 親1 */}
              <div className="grid grid-cols-[80px_1fr_1fr] gap-3 mb-3">
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>続柄</label>
                  <select value={p1r} onChange={(e) => setP1r(e.target.value)}>
                    <option value="父">父</option>
                    <option value="母">母</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>姓</label>
                  <input type="text" value={p1Sur} onChange={(e) => setP1Sur(e.target.value)} placeholder="山田" maxLength={10} autoComplete="off" />
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>名</label>
                  <input type="text" value={p1Giv} onChange={(e) => setP1Giv(e.target.value)} placeholder="一郎" maxLength={10} autoComplete="off" />
                </div>
              </div>
              {/* 親2 */}
              <div className="grid grid-cols-[80px_1fr_1fr] gap-3">
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>続柄</label>
                  <select value={p2r} onChange={(e) => setP2r(e.target.value)}>
                    <option value="母">母</option>
                    <option value="父">父</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>姓</label>
                  <input type="text" value={p2Sur} onChange={(e) => setP2Sur(e.target.value)} placeholder="山田" maxLength={10} autoComplete="off" />
                </div>
                <div>
                  <label className="block text-[11px] mb-1.5" style={{ color: "var(--ink3)" }}>名</label>
                  <input type="text" value={p2Giv} onChange={(e) => setP2Giv(e.target.value)} placeholder="花子" maxLength={10} autoComplete="off" />
                </div>
              </div>
            </div>

            {/* 診断ボタン */}
            <div className="text-center pt-2">
              <button type="submit" disabled={!canSubmit} className="btn-diagnose w-full max-w-xs">
                私の名前を紐解く
              </button>
            </div>

            {error && (
              <p className="text-center text-sm" style={{ color: "#c44" }}>{error}</p>
            )}

            {/* 免責表示 */}
            <div className="text-center text-[10px] leading-relaxed space-y-0.5 pt-2" style={{ color: "var(--ink3)", opacity: 0.7 }}>
              <p>※ 本サービスはAIによる情報を含むため、正確性を保証しません。</p>
              <p>※ 五格診断は民間習俗のひとつであり、科学的根拠はありません。</p>
              <p>※ 姓名由来・人口統計は目安であり、公式データではありません。</p>
            </div>
          </form>
        </main>

        <footer className="text-center text-[10px] py-4 border-t" style={{ color: "var(--ink3)", borderColor: "var(--border)" }}>
          <a href="/privacy" className="underline hover:opacity-70">プライバシーポリシー</a>
        </footer>
      </div>
    );
  }

  /* ===== 画面2：ローディング ===== */
  if (loading) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-screen px-4"
        style={{ background: "var(--paper3)" }}
      >
        <div className="text-center" style={{ animation: "fadeIn 0.8s ease-out" }}>
          <p
            className="text-[48px] font-semibold mb-8"
            style={{
              color: "var(--gold)",
              letterSpacing: "12px",
              animation: "shimmer 3s ease-in-out infinite",
            }}
          >
            {sur} {giv}
          </p>
          <p className="text-[13px] mb-8" style={{ color: "var(--ink3)" }}>
            あなたの名前の物語を紐解いています
          </p>
          {/* 3つのドットアニメーション */}
          <div className="flex justify-center gap-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  background: "var(--gold)",
                  animation: `dotPulse 1.4s ease-in-out ${i * 0.2}s infinite`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ===== 画面3：結果 ===== */
  if (result && kaku) {
    return (
      <div className="flex flex-col min-h-full">
        <main className="flex-1 px-4 py-8 md:py-12">
          <div ref={certificateRef} className="max-w-2xl mx-auto space-y-8">
            {/* 証明書ヘッダー */}
            <div className="text-center pb-6 border-b" style={{ borderColor: "var(--border)", animation: "fadeIn 0.6s ease-out" }}>
              <p
                className="text-[11px] tracking-[6px] mb-3"
                style={{ color: "var(--gold)", fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
              >
                Certificate of Your Name
              </p>
              <h2
                className="text-[44px] font-bold mb-2"
                style={{ color: "var(--ink)", letterSpacing: "10px" }}
              >
                {sur} {giv}
              </h2>
              {(surRead || givRead) && (
                <p className="text-[14px] mb-1" style={{ color: "var(--ink3)", letterSpacing: "4px" }}>
                  {surRead} {givRead}
                </p>
              )}
              {byear && bmonth && bday && (
                <p className="text-[12px]" style={{ color: "var(--ink3)" }}>
                  {byear}年{bmonth}月{bday}日生まれ
                </p>
              )}
            </div>

            {/* セクション① 名前の由来と意味 */}
            <section style={{ animation: "fadeInUp 0.7s ease-out 0.1s both" }}>
              <div className="flex items-center gap-3 mb-5">
                <span className="section-badge">1</span>
                <h3 className="text-base font-semibold" style={{ color: "var(--ink2)" }}>名前の由来と意味</h3>
              </div>

              {/* 苗字の由来 */}
              <div className="bg-warm rounded-[14px] p-5 mb-5">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xl font-bold" style={{ color: "var(--ink)" }}>{sur}</span>
                  <span className="type-badge">{result.surnameOrigin.type}</span>
                  <span className="text-[11px]" style={{ color: "var(--ink3)" }}>{result.surnameOrigin.population}</span>
                </div>
                <p className="text-[13px] leading-[1.9]" style={{ color: "var(--ink2)" }}>
                  {result.surnameOrigin.history}
                </p>
              </div>

              {/* 漢字一文字ずつ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                {result.kanjiMeanings.map((k, i) => (
                  <div key={i} className="border-gold-left">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-3xl font-semibold" style={{ color: "var(--ink)" }}>{k.kanji}</span>
                      <span className="text-[12px]" style={{ color: "var(--ink3)" }}>{k.reading}</span>
                    </div>
                    <p className="text-[12px] leading-[1.8] mb-1" style={{ color: "var(--ink2)" }}>{k.meaning}</p>
                    <p className="text-[11px] leading-[1.7]" style={{ color: "var(--ink3)" }}>{k.origin}</p>
                  </div>
                ))}
              </div>

              {/* 組み合わせ */}
              <div className="bg-warm2 rounded-[14px] p-5">
                <h4 className="text-[12px] font-semibold mb-2" style={{ color: "var(--gold)" }}>
                  名前全体の意味
                </h4>
                <p className="text-[13px] leading-[2]" style={{ color: "var(--ink2)" }}>
                  {result.combinedMeaning}
                </p>
              </div>
            </section>

            {/* セクション② 画数と五格の物語 */}
            <section style={{ animation: "fadeInUp 0.7s ease-out 0.2s both" }}>
              <div className="flex items-center gap-3 mb-5">
                <span className="section-badge">2</span>
                <h3 className="text-base font-semibold" style={{ color: "var(--ink2)" }}>画数と五格の物語</h3>
              </div>

              {/* SVGツリー図 */}
              <div className="card mb-5 overflow-x-auto">
                <KakuTree sur={sur} giv={giv} kaku={kaku} stories={result.kakuStories} />
              </div>

              {/* 各格のリスト */}
              <div className="space-y-3">
                {result.kakuStories.map((s, i) => (
                  <div key={i} className="card flex gap-4 items-start !p-4">
                    <div className="text-center min-w-[52px]">
                      <p className="text-[11px] font-semibold" style={{ color: "var(--gold)" }}>{s.label}</p>
                      <p className="text-xl font-bold" style={{ color: "var(--ink)" }}>{s.value}</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-[13px] font-semibold mb-1" style={{ color: "var(--ink2)" }}>{s.headline}</p>
                      <p className="text-[12px] leading-[1.8]" style={{ color: "var(--ink3)" }}>{s.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* セクション③ 世界での響き */}
            <section style={{ animation: "fadeInUp 0.7s ease-out 0.3s both" }}>
              <div className="flex items-center gap-3 mb-5">
                <span className="section-badge">3</span>
                <h3 className="text-base font-semibold" style={{ color: "var(--ink2)" }}>世界での響き</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.globalResonance.map((g, i) => (
                  <div key={i} className="card !p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[13px] font-semibold" style={{ color: "var(--ink2)" }}>{g.language}</span>
                      <span className="type-badge">{g.type}</span>
                    </div>
                    <p className="text-lg font-semibold mb-1" style={{ color: "var(--ink)", fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}>
                      {g.word}
                    </p>
                    <p className="text-[12px] leading-[1.8]" style={{ color: "var(--ink3)" }}>{g.meaning}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 広告エリア */}
            <div className="ad-area">
              <p className="text-[9px] tracking-[3px] mb-2" style={{ color: "var(--gold)" }}>ADVERTISEMENT</p>
              <p className="text-[11px]" style={{ color: "var(--ink3)" }}>広告スペース</p>
            </div>

            {/* セクション④ この名前が似合う情景 */}
            <section style={{ animation: "fadeInUp 0.7s ease-out 0.4s both" }}>
              <div className="flex items-center gap-3 mb-5">
                <span className="section-badge">4</span>
                <h3 className="text-base font-semibold" style={{ color: "var(--ink2)" }}>この名前が似合う情景</h3>
              </div>
              <div className="space-y-4">
                {result.sceneries.map((s, i) => (
                  <div key={i} className="border-gold-left">
                    <p className="text-[12px] font-semibold mb-1" style={{ color: "var(--gold)" }}>{s.scene}</p>
                    <p
                      className="text-[14px] leading-[2] italic"
                      style={{ color: "var(--ink2)", fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
                    >
                      {s.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* セクション⑤ 親子のつながり（親の名前入力時のみ） */}
            {result.parentConnection.hasConnection && result.parentConnection.connections.length > 0 && (
              <section style={{ animation: "fadeInUp 0.7s ease-out 0.5s both" }}>
                <div className="flex items-center gap-3 mb-5">
                  <span className="section-badge">5</span>
                  <h3 className="text-base font-semibold" style={{ color: "var(--ink2)" }}>親子のつながり</h3>
                </div>
                <div className="bg-warm rounded-[14px] p-5 space-y-3">
                  {result.parentConnection.connections.map((c, i) => (
                    <p key={i} className="text-[13px] leading-[2]" style={{ color: "var(--ink2)" }}>
                      {c.insight}
                    </p>
                  ))}
                </div>
              </section>
            )}

            {/* セクション⑥ ふたつの苗字（旧姓入力時のみ） */}
            {result.oldSurnameOrigin && (
              <section style={{ animation: "fadeInUp 0.7s ease-out 0.55s both" }}>
                <div className="flex items-center gap-3 mb-5">
                  <span className="section-badge">{result.parentConnection.hasConnection ? "6" : "5"}</span>
                  <h3 className="text-base font-semibold" style={{ color: "var(--ink2)" }}>ふたつの苗字を持つあなたへ</h3>
                </div>
                <div className="bg-warm2 rounded-[14px] p-5">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <span className="text-xl font-bold" style={{ color: "var(--ink)" }}>{oldSur}</span>
                    <span style={{ color: "var(--gold2)" }}>→</span>
                    <span className="text-xl font-bold" style={{ color: "var(--ink)" }}>{sur}</span>
                  </div>
                  <p className="text-[13px] leading-[2]" style={{ color: "var(--ink2)" }}>
                    {result.oldSurnameOrigin.history}
                  </p>
                </div>
              </section>
            )}

            {/* セクション⑦ あなたへのメッセージ */}
            <section style={{ animation: "fadeInUp 0.7s ease-out 0.6s both" }}>
              <div className="bg-dark-message rounded-[14px] p-6 md:p-10 text-center">
                <p
                  className="text-[12px] tracking-[4px] mb-6 italic"
                  style={{ color: "var(--gold2)", fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
                >
                  — A Message to You —
                </p>
                <p className="text-[14px] leading-[2.5] mb-6" style={{ color: "#F5F0E8" }}>
                  {result.personalMessage}
                </p>
                {result.birthdayContext && (
                  <p
                    className="text-[12px] leading-[2] italic pt-4 border-t"
                    style={{
                      color: "var(--gold3)",
                      borderColor: "rgba(196, 151, 58, 0.3)",
                      fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif",
                    }}
                  >
                    {result.birthdayContext}
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* アクションエリア */}
          <div className="max-w-2xl mx-auto mt-10 space-y-4" style={{ animation: "fadeIn 0.8s ease-out 0.8s both" }}>
            <div className="flex flex-wrap justify-center gap-3">
              {/* 画像保存 */}
              <button
                onClick={handleSaveImage}
                disabled={saving}
                className="px-5 py-2.5 rounded-lg text-[13px] font-medium transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
                style={{ background: "var(--gold)", color: "var(--paper)" }}
              >
                {saving ? "保存中…" : "画像として保存"}
              </button>
              {/* Xでシェア */}
              <button
                onClick={() => {
                  GA_EVENTS.SHARE("twitter");
                  const text = encodeURIComponent(`「${sur} ${giv}」の名前の証明書をつくりました！\n自分の名前が、もっと好きになる。\n`);
                  const url = encodeURIComponent(window.location.origin);
                  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank", "noopener,noreferrer");
                }}
                className="px-5 py-2.5 rounded-lg text-[13px] font-medium border transition-all active:scale-[0.98] cursor-pointer"
                style={{ borderColor: "var(--gold)", color: "var(--gold)", background: "transparent" }}
              >
                𝕏 Xでシェア
              </button>
              {/* 大切な人へ贈る */}
              <button
                onClick={() => {
                  GA_EVENTS.SHARE("line");
                  const text = encodeURIComponent(`あなたの名前の証明書をつくりました。自分の名前が、もっと好きになる。 ${window.location.origin}`);
                  window.open(`https://social-plugins.line.me/lineit/share?text=${text}`, "_blank", "noopener,noreferrer");
                }}
                className="px-5 py-2.5 rounded-lg text-[13px] font-medium border transition-all active:scale-[0.98] cursor-pointer"
                style={{ borderColor: "var(--gold)", color: "var(--gold)", background: "transparent" }}
              >
                大切な人へ贈る
              </button>
            </div>

            <div className="text-center">
              <button
                onClick={handleReset}
                className="text-[13px] underline transition-opacity hover:opacity-70 cursor-pointer"
                style={{ color: "var(--ink3)" }}
              >
                別の名前を診断する
              </button>
            </div>
          </div>

          {/* 免責表示 */}
          <div className="max-w-2xl mx-auto mt-8 text-center text-[10px] leading-relaxed space-y-0.5" style={{ color: "var(--ink3)", opacity: 0.7 }}>
            <p>※ 本サービスはAIによる情報を含むため、正確性を保証しません。</p>
            <p>※ 五格診断は民間習俗のひとつであり、科学的根拠はありません。</p>
            <p>※ 姓名由来・人口統計は目安であり、公式データではありません。</p>
          </div>
        </main>

        <footer className="text-center text-[10px] py-4 border-t" style={{ color: "var(--ink3)", borderColor: "var(--border)" }}>
          <a href="/privacy" className="underline hover:opacity-70">プライバシーポリシー</a>
        </footer>
      </div>
    );
  }

  return null;
}
