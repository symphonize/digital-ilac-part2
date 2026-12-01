import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Hind_Guntur, Ramabhadra } from "next/font/google";
import { cookies } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";

const body = Hind_Guntur({ subsets: ["latin", "telugu"], weight: ["400", "600", "700"], variable: "--font-hind" });
const display = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["600"], variable: "--font-barlow" });
const telugu = Ramabhadra({ subsets: ["telugu"], weight: "400", variable: "--font-ramabhadra" });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("brand");
  return { title: { default: `${t("platform")} | APBOCWWB`, template: "%s | APBOCWWB" }, description: t("board") };
}
export const viewport: Viewport = { themeColor: "#1f2f63" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  return (
    <html lang={await getLocale()} data-text={store.get("text")?.value} data-contrast={store.get("contrast")?.value} className={`${body.variable} ${display.variable} ${telugu.variable}`}>
      <body>{children}</body>
    </html>
  );
}
