export function getEnvVarBySuffix<T = any>(env: any, suffix: string) {
  const key = Object.keys(env).find((envKey) => envKey.endsWith(suffix));
  return key ? env[key] : undefined;
}
