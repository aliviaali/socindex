import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["en", "id"] as const;
const DEFAULT_LOCALE = "en";
const COOKIE = "socindex-lang";

function preferredLocale(request: NextRequest): string {
  const saved = request.cookies.get(COOKIE)?.value;
  if (saved && (LOCALES as readonly string[]).includes(saved)) return saved;
  const header = request.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const code = part.trim().split(";")[0].toLowerCase().split("-")[0];
    if ((LOCALES as readonly string[]).includes(code)) return code;
  }
  return DEFAULT_LOCALE;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return NextResponse.next();

  // "/" atau path tanpa bahasa -> arahkan ke /en atau /id
  const url = request.nextUrl.clone();
  url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // lewati API, file internal Next.js, dan semua file statis di /public (yang punya ekstensi)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
