import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "プライバシーポリシー — 名前の証明書",
};

export default function PrivacyPage() {
  return (
    <div className="flex flex-col min-h-full">
      <main className="flex-1 max-w-2xl mx-auto px-4 py-12">
        <Link
          href="/"
          className="inline-block text-sm text-accent mb-8 hover:underline"
        >
          ← トップに戻る
        </Link>

        <h1 className="text-2xl font-bold mb-8">プライバシーポリシー</h1>

        <div className="space-y-8 leading-relaxed text-sm">
          <section>
            <h2 className="text-lg font-bold mb-3">1. 収集する情報</h2>
            <p>
              本サービスでは、以下の情報を収集します。
            </p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>アクセスログ（IPアドレス、ブラウザ情報等）</li>
              <li>
                Google Analytics 4 によるアクセス解析データ（匿名化処理済み）
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-3">2. 収集しない情報</h2>
            <p>
              ユーザーが入力した名前データ（姓・名）は、サーバーに保存しません。
              診断処理はリアルタイムで行われ、処理完了後にデータは破棄されます。
              ログファイルにも名前データは記録しません。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-3">3. 第三者への情報提供</h2>
            <p>本サービスでは、以下の第三者サービスを利用しています。</p>
            <ul className="list-disc pl-6 mt-2 space-y-1">
              <li>
                <strong>Google Analytics 4</strong>
                ：アクセス解析のため、匿名化されたアクセスデータを送信します。
              </li>
              <li>
                <strong>Anthropic Claude API</strong>
                ：名前の診断処理のため、入力された姓名データをAPIに送信します。
                送信データはAnthropicの利用規約に基づいて処理され、
                本サービス側では保存しません。
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-3">
              4. Claude APIへのデータ送信について
            </h2>
            <p>
              本サービスは、入力された姓名をAnthropic社のClaude
              APIに送信し、診断結果を生成しています。
              送信されるデータは姓と名のみであり、その他の個人情報は一切含まれません。
              Anthropic社におけるデータの取り扱いについては、
              Anthropic社の利用規約およびプライバシーポリシーをご確認ください。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-3">5. 免責事項</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                本サービスはAIによる情報を含むため、正確性を保証しません。
              </li>
              <li>
                五格診断は民間習俗のひとつであり、科学的根拠はありません。
              </li>
              <li>
                姓名由来・人口統計は目安であり、公式データではありません。
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-3">6. お問い合わせ</h2>
            <p>
              本ポリシーに関するお問い合わせは、サービス運営者までご連絡ください。
            </p>
          </section>

          <p className="text-xs text-accent/60 pt-4 border-t border-border">
            制定日：2026年3月29日
          </p>
        </div>
      </main>
    </div>
  );
}
