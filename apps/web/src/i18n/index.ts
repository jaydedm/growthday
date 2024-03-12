export { I18nProvider } from "./client/i18n-provider";
export { useChangeLocale } from "./client/use-change-locale";
export { useCurrentLocale } from "./client/use-current-locale";

import { default as enUS } from "./dictionaries/en-US.json";
import { default as esES } from "./dictionaries/es-ES.json";

export default function i18n(lang: string) {
  let dictionary: any;
  switch (lang) {
    case "en-US":
      dictionary = enUS;
      break;
    case "es-ES":
      dictionary = esES;
      break;
    default:
      dictionary = enUS;
  }
  return function t(scope: string, key: string) {
    return dictionary[scope][key];
  };
}
