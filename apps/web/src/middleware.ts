import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { i18nRouter } from 'next-i18n-router';

export default auth(async (request) => {
  const nextResponse = i18nRouter(request, i18nConfig);
  const locale = nextResponse.headers.get('x-next-i18n-router-locale');

  if (locale) {
    const cleanPathname = request.nextUrl.pathname.replace(`/${locale}`, '');
    nextResponse.headers.set('x-pathname', cleanPathname);
  }

  return nextResponse;
});

export const config = {
  matcher: [
    '/((?!api|locales|_next/static|_next/image|assets|logo.svg|.well-known|favicon.ico|sw.js).*)'
  ]
};
