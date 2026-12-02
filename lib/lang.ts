/** Konstanta bahasa yang dipakai server (layout/middleware) maupun client. Tanpa "use client". */
export type Lang = "en" | "id";
export const defaultLang: Lang = "en";
export const isLang = (v: unknown): v is Lang => v === "en" || v === "id";
/** Cookie yang menyimpan pilihan bahasa terakhir (dibaca middleware untuk redirect "/"). */
export const LANG_COOKIE = "socindex-lang";
