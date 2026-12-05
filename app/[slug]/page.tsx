import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FaqAccordion from "@/app/components/cms/FaqAccordion";
import JsonLd from "@/app/components/cms/JsonLd";
import RichText from "@/app/components/cms/RichText";
import { InfoHero, InfoLayout, InfoSection, OfferCardRow, SidebarCard, TocCard } from "@/app/components/cms/InfoPage";
import { firstParam, getDetail, getInfoSidebar } from "@/app/lib/cms/server";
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
    const [page, side] = await Promise.all([getDetail<CmsPage>("pages", key, preview), getInfoSidebar(key)]);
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
    const updated = page.updatedAt ? new Date(page.updatedAt) : null;
    const meta = updated && !Number.isNaN(updated.getTime())
        ? `Last updated ${updated.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}`
        : undefined;
    const eyebrow = special ? "Special fares" : about ? "Company" : "Legal";
    // Short line under the title: the first paragraph, cut at a word boundary.
    const lead = plainText(page.content?.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "", 400);
    const shortLead = lead.length > 160 ? `${lead.slice(0, 160).replace(/\s+\S*$/, "")}…` : lead;
    const subtitle = special ? shortLead || undefined : meta;
    const title = page.heading || page.title || "";
    const faqs = page.faqs ?? [];
    const offers = side.offerCards.slice(0, 3);

    const sidebar = (
        <>
            {!special && !about && <TocCard items={toc} />}
            {special ? (
                <>
                    <SidebarCard title="Other special fares" links={side.specialFares} />
                    <SidebarCard title="Domestic airlines" links={side.airlines} />
                </>
            ) : (
                <>
                    <SidebarCard title="Company and policies" links={side.infoPages} />
                    <SidebarCard title="Special fares" links={side.specialFares} />
                </>
            )}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <p className="font-bold text-gray-900 dark:text-gray-100">Have a question?</p>
                <p className="mb-4 mt-1 text-sm text-gray-500 dark:text-gray-400">Our support team is happy to help.</p>
                <div className="flex flex-wrap gap-2">
                    <Link href="/help-center" className="inline-flex h-10 items-center rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-900 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-100 dark:hover:bg-gray-800">Help center</Link>
                    <Link href="/contact-us" className="inline-flex h-10 items-center rounded-full bg-[#FF7626] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#e6661f]">Contact us</Link>
                </div>
            </div>
        </>
    );

    return (
        <>
            <JsonLd seo={page.seo} />
            <InfoLayout
                preview={Boolean(preview)}
                seo={page.seo}
                sidebar={sidebar}
                hero={<InfoHero eyebrow={eyebrow} title={title} subtitle={subtitle} image={page.banner}>
                    {special && <Link href="/" className="inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-[#c2410c] shadow hover:bg-orange-50">Search flights</Link>}
                </InfoHero>}
            >
                <article className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
                    <RichText html={content} className={about ? "cms-features" : ""} />
                    {special && page.eligibility && (
                        <InfoSection title="Eligibility"><RichText html={page.eligibility} /></InfoSection>
                    )}
                    {special && page.requiredDocuments && (
                        <InfoSection title="Documents required"><RichText html={page.requiredDocuments} /></InfoSection>
                    )}
                </article>

                {special && offers.length > 0 && (
                    <InfoSection title="Flight offers and deals">
                        <OfferCardRow offers={offers} />
                    </InfoSection>
                )}

                {faqs.length > 0 && (
                    <InfoSection title="Frequently asked questions">
                        <FaqAccordion items={faqs.map((f) => ({ question: f.question, answer: cleanHtml(f.answer) }))} defaultOpen={null} />
                    </InfoSection>
                )}
            </InfoLayout>
        </>
    );
}
