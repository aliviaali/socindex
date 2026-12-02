"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/** Site key publik Google reCAPTCHA v2 (checkbox "Saya bukan robot"). Diisi lewat environment variable. */
export const RECAPTCHA_SITE_KEY =
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ||
  // Saat `npm run dev` otomatis pakai key uji Google (tetap harus diklik manual). Di production WAJIB key asli.
  (process.env.NODE_ENV !== "production" ? "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI" : undefined);

type Grecaptcha = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => number;
  reset: (id?: number) => void;
};
declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
    __recaptchaOnLoad?: () => void;
  }
}

const SCRIPT_ID = "google-recaptcha-script";
const SCRIPT_SRC = "https://www.google.com/recaptcha/api.js?render=explicit&onload=__recaptchaOnLoad";

function loadScript(): Promise<void> {
  return new Promise((resolve) => {
    if (window.grecaptcha?.render) return resolve();
    const previous = window.__recaptchaOnLoad;
    window.__recaptchaOnLoad = () => { previous?.(); resolve(); };
    if (document.getElementById(SCRIPT_ID)) return;
    const s = document.createElement("script");
    s.id = SCRIPT_ID;
    s.src = SCRIPT_SRC;
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
  });
}

export type RecaptchaHandle = { reset: () => void };

type Props = {
  lang: "en" | "id";
  onToken: (token: string | null) => void;
  className?: string;
};

/** Checkbox reCAPTCHA v2. Pengunjung harus mengklik sendiri. Panggil ref.reset() setelah token dipakai (sekali pakai). */
export const Recaptcha = forwardRef<RecaptchaHandle, Props>(function Recaptcha({ lang, onToken, className }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);
  const cb = useRef(onToken);
  cb.current = onToken;

  useImperativeHandle(ref, () => ({
    reset: () => {
      cb.current(null);
      if (widgetId.current !== null) window.grecaptcha?.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY) return;
    let cancelled = false;
    loadScript().then(() => {
      if (cancelled || !box.current || !window.grecaptcha) return;
      box.current.innerHTML = ""; // cegah render ganda (React Strict Mode)
      widgetId.current = window.grecaptcha.render(box.current, {
        sitekey: RECAPTCHA_SITE_KEY,
        hl: lang,
        theme: "light",
        callback: (token: string) => cb.current(token),
        "expired-callback": () => cb.current(null),
        "error-callback": () => cb.current(null),
      });
    });
    return () => {
      cancelled = true;
      widgetId.current = null;
    };
  }, [lang]);

  if (!RECAPTCHA_SITE_KEY) return null;
  return <div ref={box} className={className} />;
});
