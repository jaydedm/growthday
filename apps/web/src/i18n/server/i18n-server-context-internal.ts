import { cache } from "react";
import { I18n } from "@lingui/core";

const getServerContextInternal = cache((): { current: I18n | undefined } => {
  return { current: undefined };
});

export function setI18nContextInternal(i18n: I18n) {
  getServerContextInternal().current = i18n;
  return i18n;
}

export function getI18nContextInternal(): I18n | undefined {
  return getServerContextInternal().current;
}
