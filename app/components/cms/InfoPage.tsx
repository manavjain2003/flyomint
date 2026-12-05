import type { ReactNode } from "react";
import Link from "next/link";
import Breadcrumbs from "@/app/components/cms/Breadcrumbs";
import CmsImage from "@/app/components/cms/CmsImage";
import OfferImage from "@/app/components/cms/OfferImage";
import { PreviewBanner } from "@/app/components/cms/Layout";
import type { CmsImage as CmsImageType, CmsSeo, Offer } from "@/app/lib/cms/types";
import type { SidebarLink } from "@/app/lib/cms/server";

/**
 * Shared structure of every information page (special fares, about, legal pages, offers):
 * a coloured title band, breadcrumbs, the content column and a right-hand column of related links.
 */

/** Coloured band with the page title, a short line below it and an optional picture. */
export function InfoHero({ eyebrow, title, subtitle, image, children }: { eyebrow?: string; title: string; subtitle?: string; image?: CmsImageType; children?: ReactNode }) {
    const hasImage = Boolean(image?.url);
    return (
        <header className="relative isolate overflow-hidden bg-gradient-to-r from-[#c2410c] via-[#ea580c] to-[#f59e0b] text-white">
            <div aria-hidden className="hero-dots pointer-events-none absolute inset-0 -z-10 opacity-60" />
            <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-[minmax(0,1fr)_auto]">
                <div>
                    {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/80">{eyebrow}</p>}
                    <h1 className="max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
                    {subtitle && <p className="mt-3 max-w-2xl text-base text-white/90 sm:text-lg">{subtitle}</p>}
                    {children && <div className="mt-6">{children}</div>}
                </div>
                {hasImage && (
                    <CmsImage image={image} fallbackAlt={title} eager className="hidden h-44 w-72 rounded-2xl object-cover shadow-xl ring-1 ring-white/30 md:block lg:h-52 lg:w-96" />
                )}
            </div>
        </header>
    );
}

/** Page frame: hero, breadcrumbs, content and the sidebar. */
export function InfoLayout({ hero, seo, preview, sidebar, children }: { hero: ReactNode; seo?: CmsSeo | null; preview?: boolean; sidebar?: ReactNode; children: ReactNode }) {
    return (
        <div className="flex-1 bg-white dark:bg-neutral-950">
            <PreviewBanner show={preview} />
            {hero}
            <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
                <Breadcrumbs seo={seo} />
                <div className={sidebar ? "grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]" : ""}>
                    <main className="min-w-0">{children}</main>
                    {sidebar && <aside className="space-y-6 lg:sticky lg:top-24">{sidebar}</aside>}
                </div>
            </div>
        </div>
    );
}

/** Heading of a block inside the content column. */
export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mt-10">
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-gray-100 sm:text-xl">{title}</h2>
            {children}
        </section>
    );
}

/** Boxed list of links in the sidebar. Renders nothing without links. */
export function SidebarCard({ title, links, tone = "default" }: { title: string; links: SidebarLink[]; tone?: "default" | "accent" }) {
    if (links.length === 0) return null;
    return (
        <nav aria-label={title} className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <h3 className={`px-5 py-3 text-sm font-bold ${tone === "accent" ? "bg-[#fff4ec] text-[#c2410c] dark:bg-[#2a1608] dark:text-[#fdba74]" : "bg-gray-50 text-gray-900 dark:bg-gray-800 dark:text-gray-100"}`}>{title}</h3>
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                {links.map((l) => (
                    <li key={l.href + l.label}>
                        <Link href={l.href} className="block px-5 py-2.5 text-sm text-[#0b78ad] transition-colors hover:bg-gray-50 hover:text-[#075a82] dark:text-[#5cc0f0] dark:hover:bg-gray-800">{l.label}</Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

/** "On this page" list built from the headings of the content. */
export function TocCard({ items }: { items: { id: string; label: string }[] }) {
    if (items.length < 3) return null;
    return (
        <nav aria-label="On this page" className="hidden rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 lg:block">
            <p className="mb-3 text-sm font-bold text-gray-900 dark:text-gray-100">On this page</p>
            <ol className="space-y-1 border-l border-gray-200 dark:border-gray-800">
                {items.map((h) => (
                    <li key={h.id}>
                        <a href={`#${h.id}`} className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-sm text-gray-600 transition-colors hover:border-[#FF7626] hover:text-[#FF7626] dark:text-gray-400">{h.label}</a>
                    </li>
                ))}
            </ol>
        </nav>
    );
}

/** Row of offer cards ("Flight offers and deals"). */
export function OfferCardRow({ offers }: { offers: Offer[] }) {
    if (offers.length === 0) return null;
    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {offers.map((o) => (
                <Link key={o.id} href={`/offers/${o.slug}`} className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
                    <OfferImage offer={o} />
                    <div className="p-4">
                        <p className="text-sm font-semibold text-gray-900 group-hover:text-[#1c8fc7] dark:text-gray-100">{o.title}</p>
                        {o.couponCode && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Code: <span className="font-semibold text-[#FF7626]">{o.couponCode}</span></p>}
                    </div>
                </Link>
            ))}
        </div>
    );
}
