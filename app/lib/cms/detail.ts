import { notFound } from "next/navigation";
import { firstParam, getDetail } from "./server";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Loads one CMS record for a detail page (supports ?preview= drafts). Returns notFound() when missing. */
export async function loadDetail<T>(resource: string, params: Promise<{ slug: string }>, searchParams: SearchParams) {
    const [{ slug }, sp] = await Promise.all([params, searchParams]);
    const preview = firstParam(sp.preview);
    const item = await getDetail<T>(resource, slug, preview);
    return { item, preview: Boolean(preview) };
}

export async function requireDetail<T>(resource: string, params: Promise<{ slug: string }>, searchParams: SearchParams) {
    const { item, preview } = await loadDetail<T>(resource, params, searchParams);
    if (!item) notFound();
    return { item: item as T, preview };
}

export const pageParam = (v: string | string[] | undefined) => Math.max(1, Number(firstParam(v)) || 1);
