
import { unstable_rethrow } from "next/navigation";
import type {
    Banner, ContactPageDoc, HelpCenter, HomePage, ListResult, Offer, SiteBundle,
} from "./types";
import { CMS_PAGE_PATHS, CMS_PAGE_TITLES, INFO_PAGE_KEYS, SPECIAL_FARE_KEYS } from "./pages";

export const CMS_API_URL = (process.env.CMS_API_URL || process.env.NEXT_PUBLIC_CMS_API_URL || "").replace(/\/$/, "");

export type CmsResult<T> = { ok: true; data: T } | { ok: false; status: number };

/** CMS data is never cached here: every call goes to the CMS. */
export async function cmsFetch<T>(path: string): Promise<CmsResult<T>> {
    if (!CMS_API_URL) {
        console.error("[cms] NEXT_PUBLIC_CMS_API_URL is not set");
        return { ok: false, status: 0 };
    }
    try {
        const res = await fetch(`${CMS_API_URL}${path}`, {
            cache: "no-store",
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return { ok: false, status: res.status };
        return { ok: true, data: (await res.json()) as T };
    } catch (err) {
        unstable_rethrow(err);
        console.error(`[cms] GET ${path} failed:`, (err as Error).message);
        return { ok: false, status: 0 };
    }
}

/** Optional data: returns null on any failure (used for layout/home so the site degrades gracefully). */
export async function cmsOptional<T>(path: string): Promise<T | null> {
    const r = await cmsFetch<T>(path);
    return r.ok ? r.data : null;
}

/**
 * Required data for a page: 404 -> notFound() is handled by the caller via `null`,
 * any other failure throws so Next shows error.tsx rather than a broken page.
 */
export async function cmsRequired<T>(path: string): Promise<T | null> {
    const r = await cmsFetch<T>(path);
    if (r.ok) return r.data;
    if (r.status === 404) return null;
    throw new Error(`CMS request failed (${r.status || "network"}): ${path}`);
}

export const qs = (params: Record<string, string | number | undefined | null>) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
    });
    const s = sp.toString();
    return s ? `?${s}` : "";
};

export const getSiteBundle = () => cmsOptional<SiteBundle>("/site-config");
export const getHome = () => cmsOptional<HomePage>("/home");
export const getHelpCenter = () => cmsRequired<HelpCenter>("/help-center");
export const getContactPage = () => cmsRequired<ContactPageDoc>("/contact-page");

/** Live banners for one CMS "Banner position". A failure only hides the banners, not the page. */
export async function getBanners(position: "domestic" | "international" | "offers"): Promise<Banner[]> {
    const data = await cmsOptional<ListResult<Banner>>(`/banners${qs({ position, limit: 12 })}`);
    return (data?.items ?? []).filter((b) => b.desktopImage?.url);
}

export function listResource<T>(resource: string, params: Record<string, string | number | undefined> = {}) {
    return cmsRequired<ListResult<T>>(`/${resource}${qs(params)}`);
}

export async function getDetail<T>(resource: string, slug: string, preview?: string): Promise<T | null> {
    if (preview) {
        const draft = await cmsOptional<T>(`/preview/${encodeURIComponent(preview)}`);
        if (draft) return draft;
    }
    return cmsRequired<T>(`/${resource}/${encodeURIComponent(slug)}`);
}

export const firstParam = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);


export type SidebarLink = { label: string; href: string };
export type InfoSidebarData = { specialFares: SidebarLink[]; infoPages: SidebarLink[]; airlines: SidebarLink[]; offers: SidebarLink[]; offerCards: Offer[] };

/** Data for the right-hand column of information pages. Anything that fails to load is simply left out. */
export async function getInfoSidebar(currentKey?: string, currentOfferSlug?: string): Promise<InfoSidebarData> {
    const [pages, airlines, offers] = await Promise.all([
        cmsOptional<{ items: { key: string; title?: string; path?: string }[] }>("/pages"),
        cmsOptional<ListResult<{ name: string; slug: string }>>(`/airlines${qs({ type: "domestic", limit: 12 })}`),
        cmsOptional<ListResult<Offer>>(`/offers${qs({ limit: 8 })}`),
    ]);
    // When the page list cannot be read, show every page rather than none.
    const live = pages ? new Map(pages.items.map((p) => [p.key, p])) : null;
    const toLinks = (keys: string[]): SidebarLink[] =>
        keys
            .filter((k) => k !== currentKey && (!live || live.has(k)))
            .map((k) => ({ label: CMS_PAGE_TITLES[k], href: CMS_PAGE_PATHS[k] }));
    const offerCards = (offers?.items ?? []).filter((o) => o.slug !== currentOfferSlug);
    return {
        specialFares: toLinks(SPECIAL_FARE_KEYS),
        infoPages: toLinks(INFO_PAGE_KEYS),
        airlines: (airlines?.items ?? []).map((a) => ({ label: `${a.name} flights`, href: `/airlines/${a.slug}` })),
        offers: offerCards.slice(0, 6).map((o) => ({ label: o.title, href: `/offers/${o.slug}` })),
        offerCards,
    };
}
