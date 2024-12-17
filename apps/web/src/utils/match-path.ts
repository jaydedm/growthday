export function removeTrailingSlash(val: string): string {
  return val.endsWith('/') ? val.slice(0, -1) : val;
}

export function matchPath(asPath: string, pathname: string): boolean {
  const cleanPath = (path: string): string =>
    removeTrailingSlash(path.split('?')[0] as string);

  if (asPath === pathname) {
    return true;
  }

  const baseAsPath = cleanPath(asPath);
  const basePathname = cleanPath(pathname);

  if (baseAsPath === basePathname) {
    return true;
  }

  const basePathRegex = new RegExp(
    `^${basePathname.replace(/(\[[a-zA-Z0-9-]+])+/g, '[a-zA-Z0-9-]+')}$`
      .replace(/\[\[\.\.\.[a-zA-Z0-9-]+]]/g, '?.*')
      .replace(/\[\.\.\.[a-zA-Z0-9-]+]/g, '.*')
  );

  return basePathRegex.test(baseAsPath);
}

export function isRouteMatch(pathname: string, routes: string[]) {
  return routes.some((route) => matchPath(pathname, route));
}
