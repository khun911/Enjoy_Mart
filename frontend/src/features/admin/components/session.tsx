"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ApiError, ApiResult, PageMeta, apiRequest } from "@/shared/lib/api";
import type { AdminUser, Overview } from "./types";

type Status = "loading" | "anonymous" | "authenticated";

interface RequestOptions {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
}

interface AdminContextValue {
  status: Status;
  user: AdminUser | null;
  /** Why the visitor is signed out (for example, an expired session). */
  notice: string;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Calls /admin/... with the session cookie. A 401 signs the visitor out. */
  request: <T>(path: string, options?: RequestOptions) => Promise<ApiResult<T>>;
  overview: Overview | null;
  refreshOverview: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

const OVERVIEW_REFRESH_MS = 60_000;

export function AdminSessionProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<AdminUser | null>(null);
  const [notice, setNotice] = useState("");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [overviewVersion, setOverviewVersion] = useState(0);

  const endSession = useCallback((message: string) => {
    setUser(null);
    setOverview(null);
    setNotice(message);
    setStatus("anonymous");
  }, []);

  const request = useCallback(
    async <T,>(path: string, options: RequestOptions = {}) => {
      try {
        return await apiRequest<T>(`/admin${path}`, { ...options, credentials: "include" });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          endSession("Your session has ended. Please sign in again.");
        }
        throw error;
      }
    },
    [endSession]
  );

  // Is there already a valid session cookie?
  useEffect(() => {
    apiRequest<{ user: AdminUser }>("/admin/session", { credentials: "include" })
      .then(({ data }) => {
        setUser(data.user);
        setStatus("authenticated");
      })
      .catch((error: unknown) => {
        endSession(error instanceof ApiError && error.status === 0 ? error.message : "");
      });
  }, [endSession]);

  // Keep the sidebar counters fresh while signed in.
  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    const load = () =>
      request<Overview>("/overview")
        .then(({ data }) => {
          if (!cancelled) setOverview(data);
        })
        .catch(() => {
          // The page that needs the data shows its own error.
        });
    load();
    const timer = setInterval(load, OVERVIEW_REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [status, request, overviewVersion]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data } = await apiRequest<{ user: AdminUser }>("/admin/session", {
      method: "POST",
      body: { email, password },
      credentials: "include",
    });
    setUser(data.user);
    setNotice("");
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    await request("/session", { method: "DELETE" }).catch(() => {
      // Signing out locally is enough if the server is unreachable.
    });
    endSession("");
  }, [request, endSession]);

  const refreshOverview = useCallback(() => setOverviewVersion((v) => v + 1), []);

  const value = useMemo(
    () => ({ status, user, notice, signIn, signOut, request, overview, refreshOverview }),
    [status, user, notice, signIn, signOut, request, overview, refreshOverview]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin must be used inside AdminSessionProvider");
  return context;
}

interface QueryResult<T> {
  key: string;
  data?: T;
  meta?: PageMeta;
  error?: string;
}

/**
 * Loads GET /admin{path}. Keeps showing the previous data while a new filter or
 * page loads, so tables do not flash empty. Pass null to skip.
 */
export function useAdminQuery<T>(path: string | null) {
  const { request } = useAdmin();
  const [reloads, setReloads] = useState(0);
  const [result, setResult] = useState<QueryResult<T>>();
  const key = `${path}#${reloads}`;

  useEffect(() => {
    if (path === null) return;
    const controller = new AbortController();
    request<T>(path, { signal: controller.signal })
      .then(({ data, meta }) => setResult({ key, data, meta }))
      .catch((error: Error) => {
        if (!controller.signal.aborted) setResult({ key, error: error.message });
      });
    return () => controller.abort();
  }, [path, key, request]);

  const reload = useCallback(() => setReloads((n) => n + 1), []);
  return {
    data: result?.data,
    meta: result?.meta,
    error: result?.key === key ? result.error : undefined,
    loading: path !== null && result?.key !== key,
    reload,
  };
}
