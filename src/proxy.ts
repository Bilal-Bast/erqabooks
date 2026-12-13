import { NextResponse, type NextRequest } from "next/server";
import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { defaultLocale, isLocale, LOCALE_COOKIE, locales } from "@/i18n/config";

const SESSION_COOKIE = "erqa_session";

function detectLocale(request: NextRequest) {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  try {
    const languages = new Negotiator({
      headers: { "accept-language": request.headers.get("accept-language") ?? "" },
    }).languages();
    return match(languages, [...locales], defaultLocale);
  } catch {
    return defaultLocale;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin area: optimistic check only (real check happens in the admin layout/actions).
  if (pathname.startsWith("/admin")) {
    if (pathname !== "/admin/login" && !request.cookies.has(SESSION_COOKIE)) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return;
  }

  const first = pathname.split("/")[1];
  if (isLocale(first)) {
    // Remember the language the visitor is browsing in.
    const response = NextResponse.next();
    if (request.cookies.get(LOCALE_COOKIE)?.value !== first) {
      response.cookies.set(LOCALE_COOKIE, first, { path: "/", maxAge: 60 * 60 * 24 * 365 });
    }
    return response;
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${detectLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes, uploaded files and anything with a file extension.
  matcher: ["/((?!api|_next|uploads|.*\\..*).*)"],
};
