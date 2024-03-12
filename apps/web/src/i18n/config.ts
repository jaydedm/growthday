import { Config } from "next-i18n-router/dist/types";

export const i18nConfig: Config = {
  locales: ["en-US", "en-GB", "es-ES", "fr-FR", "fr-CA", "pt-PT", "pt-BR"],
  defaultLocale: "en-US",
  serverSetCookie: "always",
  localeCookie: "NEXT_LOCALE",
};

export const localeNameMap: Record<string, string> = {
  "en-US": "English (US)",
  "en-GB": "English (UK)",
  "es-ES": "Español (España)",
  "fr-CA": "Français (Canada)",
  "fr-FR": "Français (France)",
  "pt-BR": "Português (Brasil)",
  "pt-PT": "Português (Portugal)",
};
