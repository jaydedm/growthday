import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { i18nRouter } from 'next-i18n-router';
import { NextRequest, NextResponse } from 'next/server';

const authRoutes = ['/sign-in', '/sign-up', '/forgot-password'];
const protectedRoutes = ['/settings', '/profile'];

export default async function middleware(request: NextRequest) {
  const session = await auth();
  const isAuth = !!session?.user;

  const isAuthPage = authRoutes.includes(request.nextUrl.pathname);
  const isProtectedPage = protectedRoutes.includes(request.nextUrl.pathname);

  if (!isAuth && isProtectedPage) {
    return NextResponse.redirect(new URL('/sign-in', request.nextUrl));
  }

  if (isAuth && isAuthPage) {
    return NextResponse.redirect(new URL('/', request.nextUrl));
  }

  const nextResponse = i18nRouter(request, i18nConfig);

  let pathname = request.nextUrl.pathname;
  const locale = nextResponse.headers.get('x-next-i18n-router-locale');
  if (locale) {
    pathname = pathname.replace(`/${locale}`, '');
  }
  nextResponse.headers.set('x-pathname', pathname);

  return nextResponse;
}

export const config = {
  matcher: [
    '/((?!api|locales|_next/static|_next/image|assets|favicon.ico|sw.js).*)'
  ]
};
