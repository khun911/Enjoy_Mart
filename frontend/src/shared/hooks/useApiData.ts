"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/shared/lib/api";

/**
 * Shows the bundled data at once, then replaces it with live API data.
 * If the API is offline the bundled data stays, so the page never looks empty.
 */
export function useApiData<T>(path: string, fallback: T): T {
  const [data, setData] = useState<T>(fallback);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch<T>(path, { signal: controller.signal })
      .then(setData)
      .catch(() => {
        // Keep the fallback data.
      });
    return () => controller.abort();
  }, [path]);

  return data;
}
