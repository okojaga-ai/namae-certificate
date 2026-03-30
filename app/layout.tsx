import type { Metadata } from "next";
import { Noto_Serif_JP, Cormorant_Garamond } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const notoSerifJP = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
});

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  title: "名前の証明書 — 自分の名前が、もっと好きになる",
  description:
    "あなたの名前に込められた意味や歴史を、AIが詩的に紐解きます。姓名の由来・漢字の成り立ち・五格の文化的背景を、証明書としてお届けします。",
  metadataBase: new URL("https://src-beryl-kappa-88.vercel.app"),
  openGraph: {
    title: "名前の証明書",
    description: "自分の名前が、もっと好きになる",
    type: "website",
    siteName: "名前の証明書",
    locale: "ja_JP",
  },
  twitter: {
    card: "summary_large_image",
    title: "名前の証明書",
    description: "自分の名前が、もっと好きになる",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${notoSerifJP.variable} ${cormorant.variable} h-full antialiased`}
    >
      {GA_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}', {
                anonymize_ip: true,
                send_page_view: true
              });
            `}
          </Script>
        </>
      )}
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
