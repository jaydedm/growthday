import { getPathLocale } from '@/i18n/utils/get-path-locale';

export function removeTrailingSlash(val: string): string {
  return val.endsWith('/') ? val.slice(0, -1) : val;
}

export function cleanPath(path: string): string {
  const cleanedPath = removeTrailingSlash(path.split('?')[0].split('#')[0]);
  const locale = getPathLocale(cleanedPath);

  // If we found a locale, remove it from the path
  if (locale) {
    return cleanedPath.replace(`/${locale}`, '') || '/';
  }

  return cleanedPath;
}

export function matchPath(asPath: string, pathname: string): boolean {
  if (asPath === pathname) {
    return true;
  }

  const cleanedAsPath = cleanPath(asPath);
  const cleanedPathname = cleanPath(pathname);

  if (cleanedAsPath === cleanedPathname) {
    return true;
  }

  const pathRegex = new RegExp(
    `^${cleanedPathname.replace(/(\[[a-zA-Z0-9-]+])+/g, '[a-zA-Z0-9-]+')}$`
      .replace(/\[\[\.\.\.[a-zA-Z0-9-]+]]/g, '?.*')
      .replace(/\[\.\.\.[a-zA-Z0-9-]+]/g, '.*')
  );

  return pathRegex.test(cleanedAsPath);
}

export function isRouteMatch(pathname: string, routes: string[]) {
  return routes.some((route) => matchPath(pathname, route));
}
