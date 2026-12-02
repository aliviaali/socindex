"use client";

import Image from "next/image";
import { useLang } from "@/lib/i18n";

/**
 * Seluruh mockup dashboard (kartu statistik, grafik, donut, Influencer Insight,
 * All Platform, AI Summary) sudah ada di dalam GIF animasi — jadi di sini hanya
 * menampilkan GIF-nya saja, tanpa elemen tambahan di atasnya.
 */
export function HeroDashboard() {
  const { t } = useLang();
  const alt = t("Socindex brand intelligence dashboard: mentions, engagement, sentiment, influencer insight and AI summary");
  return (
    <div className="relative w-full max-w-[701px] overflow-hidden rounded-[44px]" style={{ aspectRatio: "900 / 755" }}>
      <Image
        src="/motion/dashboard-light.gif"
        alt={alt}
        fill
        unoptimized
        priority
        sizes="(max-width: 1024px) 100vw, 701px"
        className="object-contain dark:hidden"
      />
      <Image
        src="/motion/dashboard-dark.gif"
        alt={alt}
        fill
        unoptimized
        priority
        sizes="(max-width: 1024px) 100vw, 701px"
        className="hidden object-contain dark:block"
      />
    </div>
  );
}
