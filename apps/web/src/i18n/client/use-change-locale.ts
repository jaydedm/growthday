"use client";
import { useCallback } from "react";
import { createPathWithLocale } from "../utils/create-path-with-locale";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function useChangeLocale() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  return useCallback(
    (locale: string) => {
      router.replace(
        createPathWithLocale({
          pathname,
          search: searchParams.toString(),
          locale,
        }),
      );
      router.refresh();
    },
    [pathname, router, searchParams],
  );
}
