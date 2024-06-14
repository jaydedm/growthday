import { getAuthTokenServer } from '@/actions/get-auth-token-server';
import { i18nConfig } from '@/i18n/config';
import { i18nRouter } from 'next-i18n-router';
import { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const nextResponse = i18nRouter(request, i18nConfig);

  let pathname = request.nextUrl.pathname;
  const locale = nextResponse.headers.get('x-next-i18n-router-locale');
  if (locale) {
    pathname = pathname.replace(`/${locale}`, '');
  }
  nextResponse.headers.set('x-pathname', pathname);

  const authToken = await getAuthTokenServer({
    request,
    response: nextResponse,
  });
  nextResponse.headers.set('x-authenticated', `${!!authToken}`);

  return nextResponse;
}

export const config = {
  matcher: [
    '/((?!api|locales|_next/static|_next/image|assets|favicon.ico|sw.js).*)',
  ],
};
