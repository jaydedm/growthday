import { ReactElement } from "react";
import { getI18nContextInternal } from "./i18n-server-context-internal";
import { TransNoContext, TransProps } from "@lingui/react/server";

export function Trans(props: TransProps): ReactElement<any, any> | null {
  const i18n = getI18nContextInternal();

  if (!i18n) {
    throw new Error(
      "Lingui for RSC is not initialized. Use `setI18n()` first in root of your RSC tree.",
    );
  }

  return <TransNoContext {...props} lingui={{ i18n }} />;
}
