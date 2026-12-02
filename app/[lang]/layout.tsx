import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/inter";
import "../globals.css";
import { ThemeProvider, themeInitScript } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/lib/i18n";
import { isLang, type Lang } from "@/lib/lang";

const meta: Record<Lang, { title: string; description: string; ogTitle: string; ogDescription: string; locale: string }> = {
  en: {
    title: "Socindex — Social Media Analytics & Brand Intelligence",
    description:
      "Socindex is a big data monitoring and reputation analysis platform powered by AI. Track mentions, understand sentiment, and make faster decisions.",
    ogTitle: "Socindex — Brings Data and Sight Directly to Your Sight",
    ogDescription: "AI-powered social media analytics for media, government and businesses.",
    locale: "en_US",
  },
  id: {
    title: "Socindex — Analitik Media Sosial & Intelijen Merek",
    description:
      "Socindex adalah platform pemantauan big data dan analisis reputasi berbasis AI. Lacak sebutan, pahami sentimen, dan ambil keputusan lebih cepat.",
    ogTitle: "Socindex — Menghadirkan Data dan Wawasan Langsung ke Pandangan Anda",
    ogDescription: "Analitik media sosial berbasis AI untuk media, pemerintah, dan bisnis.",
    locale: "id_ID",
  },
};

/** Domain situs (untuk URL absolut hreflang/OpenGraph). Isi NEXT_PUBLIC_SITE_URL di Vercel, mis. https://socindex.net */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "id" }];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const m = meta[lang];
  return {
    metadataBase: new URL(siteUrl),
    title: m.title,
    description: m.description,
    icons: { icon: { url: "/logo.png", type: "image/png" }, apple: "/logo.png" },
    // hreflang: memberi tahu Google versi bahasa lain dari halaman ini
    alternates: { canonical: `/${lang}`, languages: { en: "/en", id: "/id", "x-default": "/en" } },
    openGraph: { title: m.ogTitle, description: m.ogDescription, type: "website", locale: m.locale, url: `/${lang}` },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#171c22" },
  ],
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <LanguageProvider lang={lang}>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
