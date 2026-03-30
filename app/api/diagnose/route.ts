import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    // レート制限（1分あたり5リクエスト/IP）
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() || "unknown";
    const limiter = rateLimit(ip, { maxRequests: 5, windowMs: 60 * 1000 });

    if (!limiter.success) {
      return NextResponse.json(
        {
          error: `リクエスト数が上限に達しました。${limiter.retryAfterSeconds}秒後にお試しください。`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(limiter.retryAfterSeconds),
          },
        }
      );
    }

    const apiKey = process.env.NAMAE_ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "APIキーが設定されていません" },
        { status: 500 }
      );
    }

    const anthropic = new Anthropic({ apiKey });

    const { sei, mei } = await request.json();

    // 入力バリデーション
    if (!sei || !mei) {
      return NextResponse.json(
        { error: "姓と名の両方を入力してください" },
        { status: 400 }
      );
    }

    // 漢字・ひらがな・カタカナのみ許可（最大10文字ずつ）
    const namePattern = /^[\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF]{1,10}$/;
    if (!namePattern.test(sei) || !namePattern.test(mei)) {
      return NextResponse.json(
        { error: "姓名は漢字・ひらがな・カタカナ（各10文字以内）で入力してください" },
        { status: 400 }
      );
    }

    const systemPrompt = `あなたは日本の姓名文化に詳しい研究者であり、詩人でもあります。
ユーザーの名前について、以下の構成でJSON形式で回答してください。

重要なルール：
- 吉凶・採点・ランキングは一切しないこと
- 「〜とされています」「〜という解釈があります」等の留保表現を使うこと
- 実在しない著名人を捏造しないこと
- 特定の名前を否定的に扱わないこと
- 五格は「民間習俗のひとつ」として扱うこと
- 断言的に運命や性格を決めつけないこと

JSON構造：
{
  "seiAnalysis": {
    "origin": "苗字の由来（地名由来・職業由来等。「〜とされています」形式で）",
    "history": "苗字の歴史的背景（推測を含む場合は明示）"
  },
  "meiAnalysis": {
    "kanjiMeanings": [
      { "kanji": "一文字", "meaning": "その漢字の成り立ちと文化的意味" }
    ]
  },
  "combinedMeaning": "姓名を組み合わせた時に浮かぶ情景や詩的な解釈（200文字以上）",
  "worldEcho": "世界の言語で似た響きや意味を持つ言葉との偶然の共鳴（「〜に似た響きがあります」形式）",
  "message": "この名前を持つ人への、温かく肯定的なメッセージ（150文字以上）。運命論的にならず、名前そのものの美しさを讃える内容にすること。"
}

必ず有効なJSON形式で回答し、JSON以外のテキストを含めないでください。`;

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: `姓: ${sei}、名: ${mei} について分析してください。`,
        },
      ],
      system: systemPrompt,
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "予期しない応答形式です" },
        { status: 500 }
      );
    }

    // Claude が ```json ... ``` で囲む場合があるので除去
    const jsonText = content.text
      .replace(/^```json\s*/i, "")
      .replace(/```\s*$/, "")
      .trim();
    const result = JSON.parse(jsonText);

    // 名前データをログに残さない（LEGAL.md準拠）
    // console.log や外部送信は一切行わない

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
