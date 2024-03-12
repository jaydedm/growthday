import { i18nConfig } from "@/i18n/config";
import { i18nRouter } from "next-i18n-router";
import { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  return i18nRouter(request, i18nConfig);
}

export const config = {
  matcher: [
    "/((?!api|locales|_next/static|_next/image|assets|favicon.ico|sw.js).*)",
  ],
};
