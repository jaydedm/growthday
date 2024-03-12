import { LinguiConfig } from "@lingui/conf";
import { formatter } from "./lingui/formatter";
import { i18nConfig } from "./src/i18n/config";

const linguiConfig: LinguiConfig = {
  locales: i18nConfig.locales as string[],
  sourceLocale: i18nConfig.defaultLocale,
  fallbackLocales: { default: i18nConfig.defaultLocale },
  orderBy: "messageId",
  catalogs: [
    {
      path: "<rootDir>/public/locales/{locale}",
      include: ["<rootDir>/src/"],
      exclude: ["**/node_modules/**"],
    },
  ],
  format: formatter(),
};

export default linguiConfig;
