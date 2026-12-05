import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/app/components/cms/Breadcrumbs";
import CmsImage from "@/app/components/cms/CmsImage";
import FaqAccordion from "@/app/components/cms/FaqAccordion";
import JsonLd from "@/app/components/cms/JsonLd";
import RichText from "@/app/components/cms/RichText";
import { ArticleCard, ArticleHeader, PageContainer, PreviewBanner, SectionHeading } from "@/app/components/cms/Layout";
import { firstParam, getDetail } from "@/app/lib/cms/server";
import { pageKeyForSlug } from "@/app/lib/cms/pages";
import { seoToMetadata } from "@/app/lib/cms/seo";
import { cleanHtml, plainText } from "@/app/lib/cms/sanitize";
import type { CmsPage } from "@/app/lib/cms/types";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * Fixed CMS pages: about-us, privacy-policy, terms-and-conditions, disclaimer, payment-and-refund-policy
 * and the four special-fare pages. Every other unknown URL is a normal 404.
 */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const [{ slug }, sp] = await Promise.all([params, searchParams]);
    const key = pageKeyForSlug(slug);
    if (!key) return {};
    const preview = firstParam(sp.preview);
    const page = await getDetail<CmsPage>("pages", key, preview);
    return page ? seoToMetadata(page.seo, { preview: Boolean(preview) }) : {};
}

export default async function CmsStaticPage({ params, searchParams }: Props) {
    const [{ slug }, sp] = await Promise.all([params, searchParams]);
    const key = pageKeyForSlug(slug);
    if (!key) notFound();
    const preview = firstParam(sp.preview);
    const page = await getDetail<CmsPage>("pages", key, preview);
    if (!page) notFound();

    const special = page.kind === "special-fare";
    const about = key === "about";
    // Editors often leave empty paragraphs / stacked <br>, which show up as big blank gaps. Drop them.
    const tidy = (html?: string | null) =>
        html?.replace(/<p[^>]*>(?:\s|&nbsp;|\u00a0|<br\s*\/?>)*<\/p>/gi, "").replace(/(?:<br\s*\/?>\s*){2,}/gi, "<br>");
    // About page: bold the "Title:" lead-in of each bullet so the tiles get a heading (CSS: .cms-features).
    const prepared = tidy(about ? page.content?.replace(/<li>(<p>)?([^<:]{3,60}):\s/g, "<li>$1<strong>$2</strong> ") : page.content);
    // Give each <h2> an id and build the "On this page" list from them.
    const toc: { id: string; label: string }[] = [];
    const decode = (v: string) => v.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    const content = cleanHtml(prepared).replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs: string, inner: string) => {
        const id = `section-${toc.length + 1}`;
        toc.push({ id, label: decode(plainText(inner, 90)) });
        return `<h2${attrs} id="${id}">${inner}</h2>`;
    });
    const showToc = !about && !special && toc.length >= 3;
    const helpLinks = (
        <div className="flex flex-wrap gap-3">
            <Link href="/help-center" className="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-900 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-100 dark:hover:bg-gray-800">Help center</Link>
            <Link href="/contact-us" className="inline-flex h-11 items-center rounded-full bg-[#FF7626] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#e6661f]">Contact us</Link>
        </div>
    );
    const updated = page.updatedAt ? new Date(page.updatedAt) : null;
    const meta = updated && !Number.isNaN(updated.getTime())
        ? `Last updated ${updated.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}`
        : undefined;
    const eyebrow = special ? "Special fares" : key === "about" ? "Company" : "Legal";
    const hasFaqs = Boolean(page.faqs && page.faqs.length > 0);

    return (
        <div className="page-dots flex-1 bg-slate-50 dark:bg-neutral-950">
            <PreviewBanner show={Boolean(preview)} />
            <JsonLd seo={page.seo} />
            <PageContainer wide>
                <Breadcrumbs seo={page.seo} />
                <ArticleHeader eyebrow={eyebrow} title={page.heading || page.title || ""} meta={meta} />
                <CmsImage image={page.banner} fallbackAlt={page.title || ""} eager className="w-full rounded-3xl object-cover max-h-80 mb-8 shadow-lg ring-1 ring-black/5" />

                <div className={showToc ? "grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_17rem] lg:items-start" : ""}>
                {showToc && (
                    <nav aria-label="On this page" className="hidden rounded-3xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:top-24 lg:block">
                        <p className="mb-3 text-sm font-bold text-gray-900 dark:text-gray-100">On this page</p>
                        <ol className="space-y-1 border-l border-gray-200 dark:border-gray-800">
                            {toc.map((h) => (
                                <li key={h.id}>
                                    <a href={`#${h.id}`} className="-ml-px block border-l-2 border-transparent py-1 pl-3 text-sm text-gray-600 transition-colors hover:border-[#FF7626] hover:text-[#FF7626] dark:text-gray-400">{h.label}</a>
                                </li>
                            ))}
                        </ol>
                    </nav>
                )}
                <ArticleCard>
                    <RichText html={content} className={about ? "cms-features" : ""} />

                    {special && page.eligibility && (
                        <section className="mt-10 pt-8 border-t border-gray-200 dark:border-gray-800">
                            <SectionHeading>Eligibility</SectionHeading>
                            <RichText html={page.eligibility} />
                        </section>
                    )}
                    {special && page.requiredDocuments && (
                        <section className="mt-10 pt-8 border-t border-gray-200 dark:border-gray-800">
                            <SectionHeading>Required documents</SectionHeading>
                            <RichText html={page.requiredDocuments} />
                        </section>
                    )}
                    {special && (
                        <Link href="/" className="mt-10 inline-flex h-12 items-center rounded-full bg-[#FF7626] px-8 text-sm font-semibold text-white hover:bg-[#e6661f] transition-colors">Search flights</Link>
                    )}
                </ArticleCard>
                {showToc && (
                    <aside className="hidden rounded-3xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 xl:sticky xl:top-24 xl:block">
                        <p className="font-bold text-gray-900 dark:text-gray-100">Have a question?</p>
                        <p className="mb-4 mt-1 text-sm text-gray-500 dark:text-gray-400">Our support team is happy to help with anything on this page.</p>
                        {helpLinks}
                    </aside>
                )}
                </div>

                {!special && (
                    <aside className={`mt-8 flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white px-6 py-5 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:items-center sm:justify-between ${showToc ? "xl:hidden" : ""}`}>
                        <div>
                            <p className="font-bold text-gray-900 dark:text-gray-100">Have a question about this page?</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Our support team is happy to help.</p>
                        </div>
                        {helpLinks}
                    </aside>
                )}

                {hasFaqs && (
                    <section className="mt-12">
                        <SectionHeading>Frequently asked questions</SectionHeading>
                        <FaqAccordion items={page.faqs!.map((f) => ({ question: f.question, answer: cleanHtml(f.answer) }))} defaultOpen={null} />
                    </section>
                )}
            </PageContainer>
        </div>
    );
}