import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    // レート制限（1分あたり10リクエスト/IP — ENGINEER.md準拠）
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() || "unknown";
    const limiter = rateLimit(ip, { maxRequests: 10, windowMs: 60 * 1000 });

    if (!limiter.success) {
      return NextResponse.json(
        { error: `リクエスト数が上限に達しました。${limiter.retryAfterSeconds}秒後にお試しください。` },
        { status: 429, headers: { "Retry-After": String(limiter.retryAfterSeconds) } }
      );
    }

    const apiKey = process.env.NAMAE_ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "APIキーが設定されていません" }, { status: 500 });
    }

    const anthropic = new Anthropic({ apiKey });

    const body = await request.json();
    const { sur, giv, surRead, givRead, oldSur, oldRead, byear, bmonth, bday, p1Sur, p1Giv, p1r, p2Sur, p2Giv, p2r } = body;

    // 入力バリデーション
    if (!sur || !giv) {
      return NextResponse.json({ error: "姓と名を入力してください" }, { status: 400 });
    }

    const namePattern = /^[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]{1,10}$/;
    if (!namePattern.test(sur) || !namePattern.test(giv)) {
      return NextResponse.json(
        { error: "姓名は漢字・ひらがな・カタカナ（各10文字以内）で入力してください" },
        { status: 400 }
      );
    }

    // オプション項目の構成
    const hasOldSur = oldSur && oldSur.trim().length > 0;
    const hasBirthday = byear && bmonth && bday;
    const hasParent1 = p1Sur && p1Giv;
    const hasParent2 = p2Sur && p2Giv;

    let optionalContext = "";
    if (hasOldSur) {
      optionalContext += `\n旧姓: ${oldSur}（読み: ${oldRead || "不明"}）`;
    }
    if (hasBirthday) {
      optionalContext += `\n生年月日: ${byear}年${bmonth}月${bday}日`;
    }
    if (hasParent1) {
      optionalContext += `\n親1（${p1r || "父"}）: ${p1Sur} ${p1Giv}`;
    }
    if (hasParent2) {
      optionalContext += `\n親2（${p2r || "母"}）: ${p2Sur} ${p2Giv}`;
    }

    const systemPrompt = `あなたは日本の姓名文化に詳しい研究者であり、詩人でもあります。
ユーザーの名前について分析し、純粋なJSONのみ返してください。コードブロック(\`\`\`)は使わないでください。

重要なルール：
- 吉凶・採点・ランキングは一切しないこと
- 「〜とされています」「〜という解釈があります」等の留保表現を使うこと
- 実在しない著名人を捏造しないこと
- 特定の名前を否定的に扱わないこと
- 五格は「民間習俗のひとつ」として扱うこと
- 断言的に運命や性格を決めつけないこと
- 具体的な統計数値は「およそ〇〇万人」等の概数表現にすること

JSONスキーマ：
{
  "surnameOrigin": {
    "history": "苗字の歴史・由来（80字以上・「〜とされています」形式）",
    "type": "地名由来 | 職業由来 | 氏族由来 | その他",
    "population": "全国におよそ〇〇万人"
  },
  "oldSurnameOrigin": null または { "history": "旧姓の由来", "type": "...", "population": "..." },
  "kanjiMeanings": [
    {
      "kanji": "一文字",
      "reading": "その漢字の読み",
      "meaning": "漢字の意味（45字以上）",
      "origin": "語源・成り立ち（30字以上）"
    }
  ],
  "combinedMeaning": "姓名全体の組み合わせが描く意味や情景（70字以上）",
  "kakuStories": [
    {
      "label": "総格 | 天格 | 人格 | 地格 | 外格",
      "value": 数値（フロントで計算するのでダミー値でOK）,
      "headline": "詩的な一行タイトル（8字以内）",
      "description": "その格が暗示する物語（40字以上・断言せず留保表現）"
    }
  ],
  "globalResonance": [
    {
      "language": "言語名",
      "type": "音 | 意味",
      "word": "外国語の単語",
      "meaning": "意味と文化的文脈（40字以上）"
    }
  ],
  "sceneries": [
    {
      "scene": "情景タイトル（8字以内）",
      "description": "詩的な描写（60字以上）"
    }
  ],
  "parentConnection": {
    "hasConnection": ${hasParent1 || hasParent2 ? "true（親の名前が提供されている場合）" : "false"},
    "connections": [
      {
        "insight": "親子の名前のつながりについての詩的な洞察（60字以上）"
      }
    ]
  },
  "personalMessage": "この名前を持つ人への感動的なメッセージ（200字以上・断言なし・名前の美しさを讃える）",
  "birthdayContext": "${hasBirthday ? "命名された時代の背景（その年代の日本の文化・社会背景と名付けの傾向）60字以上" : "空文字列"}"
}

kanjiMeaningsには姓名のすべての漢字を含めてください（姓の漢字から順に）。
kakuStoriesは必ず5つ（総格・天格・人格・地格・外格）を含めてください。
globalResonanceは3つ以上含めてください。
sceneriesは3つ含めてください。
${!hasParent1 && !hasParent2 ? "parentConnectionのhasConnectionはfalseにし、connectionsは空配列にしてください。" : ""}
${!hasOldSur ? "oldSurnameOriginはnullにしてください。" : ""}
${!hasBirthday ? "birthdayContextは空文字列にしてください。" : ""}`;

    const userMessage = `姓: ${sur}（読み: ${surRead || "不明"}）、名: ${giv}（読み: ${givRead || "不明"}）${optionalContext}

この名前について分析してください。`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4000,
      messages: [{ role: "user", content: userMessage }],
      system: systemPrompt,
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json({ error: "予期しない応答形式です" }, { status: 500 });
    }

    // Claude が ```json ... ``` で囲む場合があるので除去
    const jsonText = content.text
      .replace(/^```json\s*/i, "")
      .replace(/```\s*$/, "")
      .trim();
    const result = JSON.parse(jsonText);

    // 名前データをログに残さない（LEGAL.md準拠）
    return NextResponse.json(result);
  } catch (error) {
    // エラーログにも名前データを含めない
    console.error("診断APIエラー:", error instanceof Error ? error.message : "不明なエラー");
    return NextResponse.json(
      { error: "診断中にエラーが発生しました。しばらくしてからお試しください。" },
      { status: 500 }
    );
  }
}
