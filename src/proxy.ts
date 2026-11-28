import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isAdminEmail } from "@/lib/admin-access";

/**
 * Next 16 proxy (formerly middleware). Handles:
 *   1. `admin.*` hostname — funnels all paths into /admin/*
 *   2. Supabase session refresh on every request
 *   3. Real JWT-backed auth gate on /admin/* (except /admin/login and /admin/reset-password), restricted to the ADMIN_EMAILS allowlist
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get("host") || "";

  // Response we'll mutate as @supabase/ssr writes refreshed cookies.
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: getUser() validates the JWT against Supabase — presence of
  // cookies alone does not mean the session is valid.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // admin.vergeo.company — rewrite /* to /admin/*, protected below.
  if (hostname.startsWith("admin.")) {
    if (pathname === "/" || pathname === "") {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
    if (!pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
  }

  const isAdminPath = pathname.startsWith("/admin");
  const isPublicAdminPath =
    pathname.startsWith("/admin/login") || pathname.startsWith("/admin/reset-password");

  // Redirect while carrying over any cookies Supabase just wrote (refresh / sign-out).
  const redirectWithCookies = (target: URL) => {
    const redirectResponse = NextResponse.redirect(target);
    response.cookies.getAll().forEach((c) => redirectResponse.cookies.set(c));
    return redirectResponse;
  };

  // Signed-in but not on the ADMIN_EMAILS allowlist: sign out, send to login.
  if (isAdminPath && user && !isAdminEmail(user.email)) {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore — cookies are still cleared below via setAll where possible
    }
    if (pathname.startsWith("/admin/login")) return response;
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    url.searchParams.set("error", "unauthorized");
    return redirectWithCookies(url);
  }

  // Gate /admin/* except the login and password-reset pages.
  if (isAdminPath && !isPublicAdminPath && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    url.searchParams.set("redirect", pathname);
    return redirectWithCookies(url);
  }

  // Already-logged-in (and allowed) users shouldn't see the login page.
  if (pathname === "/admin/login" && user) {
    return redirectWithCookies(new URL("/admin/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
