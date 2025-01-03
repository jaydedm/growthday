export type OverridePathToArray<
  T,
  K extends string
> = K extends `${infer F}.${infer R}`
  ? F extends keyof T
    ? Omit<T, F> & { [P in F]: OverridePathToArray<T[F], R> }
    : T
  : { [P in keyof T]: P extends Extract<K, keyof T> ? T[P][] : T[P] };

export type Nullable<T> = T | null | undefined;
