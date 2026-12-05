import type { ReactNode } from "react";
import Link from "next/link";
import CmsImage from "@/app/components/cms/CmsImage";
import FaqAccordion from "@/app/components/cms/FaqAccordion";
import RichText from "@/app/components/cms/RichText";
import { cleanHtml } from "@/app/lib/cms/sanitize";
import type { CmsFaq, CmsImage as CmsImageType } from "@/app/lib/cms/types";

/** Large title block with an optional banner image behind it. */
export function DetailHero({ eyebrow, title, image, children }: { eyebrow?: string; title: string; image?: CmsImageType; children?: ReactNode }) {
    const hasImage = Boolean(image?.url);
    return (
        <header className="relative overflow-hidden rounded-3xl border border-gray-200 dark:border-gray-800 bg-gradient-to-br from-[#0f2744] via-[#14395f] to-[#1c8fc7] text-white">
            {hasImage && (
                <>
                    <CmsImage image={image} fallbackAlt={title} eager className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b1b30]/90 via-[#0b1b30]/55 to-[#0b1b30]/30" />
                </>
            )}
            <div className="relative px-6 py-10 sm:px-10 sm:py-14">
                {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-sky-200 mb-2">{eyebrow}</p>}
                <h1 className="text-3xl sm:text-5xl font-bold leading-tight max-w-3xl">{title}</h1>
                {children && <div className="mt-6">{children}</div>}
            </div>
        </header>
    );
}

export function Block({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="mt-10">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-5">{title}</h2>
            {children}
        </section>
    );
}

/** Label / value tiles. Entries without a value are skipped. */
export function Facts({ items }: { items: [string, string | number | null | undefined][] }) {
    const shown = items.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "");
    if (shown.length === 0) return null;
    return (
        <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {shown.map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</dt>
                    <dd className="mt-1 text-[15px] font-semibold text-gray-900 dark:text-gray-100 break-words">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

/** Rich text inside a readable card, hidden when empty. */
export function RichBlock({ title, html }: { title: string; html?: string | null }) {
    if (!cleanHtml(html)) return null;
    return (
        <Block title={title}>
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-5 py-6 sm:px-8"><RichText html={html} /></div>
        </Block>
    );
}

export function FaqBlock({ faqs, title = "Frequently asked questions" }: { faqs?: CmsFaq[]; title?: string }) {
    const items = (faqs ?? []).map((f) => ({ question: f.question, answer: cleanHtml(f.answer) }));
    if (items.length === 0) return null;
    return <Block title={title}><FaqAccordion items={items} /></Block>;
}

/** Simple previous / next links for listing pages (`basePath` may already hold a query). */
export function Pager({ basePath, page, pages }: { basePath: string; page: number; pages: number }) {
    if (pages <= 1) return null;
    const href = (p: number) => `${basePath}${basePath.includes("?") ? "&" : "?"}page=${p}`;
    const cls = "rounded-full border border-gray-200 dark:border-gray-700 px-4 py-2 text-sm font-semibold text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800";
    return (
        <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
            {page > 1 && <Link href={href(page - 1)} className={cls}>← Previous</Link>}
            <span className="text-sm text-gray-500 dark:text-gray-400">Page {page} of {pages}</span>
            {page < pages && <Link href={href(page + 1)} className={cls}>Next →</Link>}
        </nav>
    );
}

export const cardClass = "bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden block hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-shadow";
