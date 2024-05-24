import { ReactNode } from 'react';

export type LayoutProps<T extends {} = {}> = {
  params: T & {
    lang: string;
  };
  children: ReactNode;
};

export type PageProps<T extends {} = {}> = {
  params: T & {
    lang: string;
  };
};

export type Nullable<T> = T | null | undefined;

export type OverridePathToArray<
  T,
  K extends string,
> = K extends `${infer F}.${infer R}`
  ? F extends keyof T
    ? Omit<T, F> & { [P in F]: OverridePathToArray<T[F], R> }
    : T
  : { [P in keyof T]: P extends Extract<K, keyof T> ? T[P][] : T[P] };
