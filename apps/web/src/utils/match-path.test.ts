import { matchPath } from './match-path';

describe('matchPath', () => {
  const matches = [
    ['/cake', '/cake'],
    ['/cake', '/cake/'],
    ['/cake', '/cake?frige=warm'],
    ['/cake', '/cake?frige=warm&freezer=cold'],
    ['/[id]', '/cake'],
    ['/[anything-goes]', '/cake'],
    ['/c/[id]/practitioner/[pid]/[anything-goes]', '/c/1/practitioner/2/3'],
    ['/[...rest]', '/cake'],
    ['/[...rest]', '/cake/fake/snake?shake=true'],
    ['/shop/[[...rest]]', '/shop'],
    ['/shop/[[...rest]]', '/shop/'],
    ['/shop/[[...rest]]', '/shop/snake'],
    ['/[...rest]/fake/snake', '/cake/fake/snake?shake=true'],
    ['/welcome', '/welcome/?verifier=z3vvsSm']
  ] as Array<[string, string]>;

  const nonMatches = [
    ['/stake', '/snake'],
    ['/cake', '/cake/subpath-not-ok'],
    ['/cake/[oh-whats-this]', '/cake/'],
    ['/[...rest]/nope/snake', '/cake/fake/snake?shake=true'],
    ['/[...rest]', '/']
  ] as Array<[string, string]>;

  matches.forEach(([path, asPath]) => {
    it(`matches ${asPath} to ${path}`, () => {
      expect(matchPath(asPath, path)).toEqual(true);
    });
  });

  nonMatches.forEach(([path, asPath]) => {
    it(`does not match ${asPath} to ${path}`, () => {
      expect(matchPath(asPath, path)).toEqual(false);
    });
  });
});
