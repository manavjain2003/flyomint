import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";


type Redirect = { fromPath: string; toPath: string; statusCode: 301 | 302 };

const CMS = (process.env.CMS_API_URL || process.env.NEXT_PUBLIC_CMS_API_URL || "").replace(/\/$/, "");
/** Redirects are read from the CMS on every request. If the CMS cannot be reached, the page loads without redirecting. */
async function findRedirect(path: string): Promise<Redirect | undefined> {
    try {
        const res = await fetch(`${CMS}/redirects`, { cache: "no-store", signal: AbortSignal.timeout(1500) });
        if (!res.ok) return undefined;
        const list = (await res.json()) as Redirect[];
        return list.find((r) => (r.fromPath.replace(/\/$/, "") || "/") === path);
    } catch {
        return undefined;
    }
}

export async function proxy(request: NextRequest) {
    if (!CMS) return NextResponse.next();
    const path = request.nextUrl.pathname.replace(/\/$/, "") || "/";
    const hit = await findRedirect(path);
    if (!hit) return NextResponse.next();

    const target = /^https?:\/\//i.test(hit.toPath) ? new URL(hit.toPath) : new URL(hit.toPath, request.url);
    if (target.pathname === request.nextUrl.pathname && target.origin === request.nextUrl.origin) return NextResponse.next();
    return NextResponse.redirect(target, hit.statusCode === 302 ? 302 : 301);
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
