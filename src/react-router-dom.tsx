"use client";

/**
 * Compatibility layer that maps a minimal subset of the react-router-dom
 * API to Next.js App Router primitives. This allows us to keep the existing
 * component and page code (which imports from "react-router-dom") while
 * running entirely on Next.js routing under the hood.
 *
 * NOTE: This shim intentionally only implements the pieces actually used
 * in the current codebase.
 */

import React, { useEffect, useMemo } from "react";
import NextLink from "next/link";
import {
  usePathname as useNextPathname,
  useRouter as useNextRouter,
  useSearchParams as useNextSearchParams,
  useParams as useNextParams,
} from "next/navigation";

// ---------------------------------------------------------------------------
// Link
// ---------------------------------------------------------------------------

type LinkProps = React.PropsWithChildren<{
  to: string;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  "aria-current"?: "page" | undefined;
}>;

export function Link({ to, children, ...rest }: LinkProps) {
  // Allow both absolute and hash links
  return (
    <NextLink href={to} {...rest}>
      {children}
    </NextLink>
  );
}

// ---------------------------------------------------------------------------
// Location
// ---------------------------------------------------------------------------

export interface Location {
  pathname: string;
  search: string;
  hash: string;
  state: unknown;
  key: string;
}

export function useLocation(): Location {
  const pathname = useNextPathname();
  const searchParams = useNextSearchParams();

  const search = useMemo(() => {
    const qs = searchParams?.toString() ?? "";
    return qs ? `?${qs}` : "";
  }, [searchParams]);

  const hash =
    typeof window !== "undefined" ? window.location.hash ?? "" : "";

  return {
    pathname: pathname ?? "/",
    search,
    hash,
    state: null,
    key: "next",
  };
}

// ---------------------------------------------------------------------------
// Navigate (component) and useNavigate (hook)
// ---------------------------------------------------------------------------

type NavigateOptions = {
  replace?: boolean;
  state?: unknown;
};

export function useNavigate() {
  const router = useNextRouter();

  return (to: string | number, options?: NavigateOptions) => {
    if (typeof to === "number") {
      if (to < 0) {
        router.back();
      } else {
        // Next.js router does not support forward navigation directly
        router.refresh();
      }
      return;
    }

    if (options?.replace) {
      router.replace(to);
    } else {
      router.push(to);
    }
  };
}

interface NavigateProps {
  to: string;
  replace?: boolean;
  state?: unknown;
}

export function Navigate({ to, replace }: NavigateProps) {
  const router = useNextRouter();

  useEffect(() => {
    if (replace) {
      router.replace(to);
    } else {
      router.push(to);
    }
  }, [router, to, replace]);

  return null;
}

// ---------------------------------------------------------------------------
// Search params
// ---------------------------------------------------------------------------

type SetSearchParamsOptions = {
  replace?: boolean;
  state?: unknown;
};

export function useSearchParams(): [
  URLSearchParams,
  (next: URLSearchParams, options?: SetSearchParamsOptions) => void,
] {
  const nextSearchParams = useNextSearchParams();
  const pathname = useNextPathname();
  const router = useNextRouter();

  const current = useMemo(
    () => new URLSearchParams(nextSearchParams?.toString() ?? ""),
    [nextSearchParams]
  );

  const setSearchParams = (
    next: URLSearchParams,
    options?: SetSearchParamsOptions
  ) => {
    const qs = next.toString();
    const url = qs ? `${pathname}?${qs}` : pathname ?? "/";

    if (options?.replace) {
      router.replace(url);
    } else {
      router.push(url);
    }
  };

  return [current, setSearchParams];
}

// ---------------------------------------------------------------------------
// Params
// ---------------------------------------------------------------------------

export function useParams<
  TParams extends Record<string, string | undefined> = Record<
    string,
    string | undefined
  >,
>(): TParams {
  const params = useNextParams() ?? {};
  return params as TParams;
}

// ---------------------------------------------------------------------------
// BrowserRouter / Routes / Route
// ---------------------------------------------------------------------------
// These are only used inside the legacy App.tsx, which is no longer part of
// the Next.js entry point. They are implemented as no-ops to keep TypeScript
// and the module graph happy without introducing an extra routing layer.

export function BrowserRouter({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

export function Routes({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function Route(_props: unknown) {
  return null;
}

