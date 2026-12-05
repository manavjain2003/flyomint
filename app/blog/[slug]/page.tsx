import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/app/components/cms/Breadcrumbs";
import CmsImage from "@/app/components/cms/CmsImage";
import { Block, cardClass } from "@/app/components/cms/DetailKit";
import JsonLd from "@/app/components/cms/JsonLd";
import { ArticleCard, ArticleHeader, PageContainer, PreviewBanner } from "@/app/components/cms/Layout";
import RichText from "@/app/components/cms/RichText";
import { formatDate } from "@/app/lib/cms/format";
import { loadDetail, requireDetail } from "@/app/lib/cms/detail";
import { seoToMetadata } from "@/app/lib/cms/seo";
import { getSiteBundle } from "@/app/lib/cms/server";
import type { Blog } from "@/app/lib/cms/types";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { item, preview } = await loadDetail<Blog>("blogs", params, searchParams);
    return item ? seoToMetadata(item.seo, { preview }) : {};
}

export default async function BlogPostPage({ params, searchParams }: Props) {
    const [{ item: b, preview }, site] = await Promise.all([requireDetail<Blog>("blogs", params, searchParams), getSiteBundle()]);
    const meta = [b.author, formatDate(b.publishAt || b.createdAt, site?.theme?.dateFormat), b.category].filter(Boolean).join(" · ");
    const share = b.shareLinks;
    const chip = "rounded-full border border-gray-200 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800";
    return (
        <div className="flex-1 bg-slate-50 dark:bg-neutral-950">
            <PreviewBanner show={preview} />
            <JsonLd seo={b.seo} />
            <PageContainer narrow>
                <Breadcrumbs seo={b.seo} />
                <ArticleHeader eyebrow="Travel blog" title={b.title} meta={meta} />
                {b.image?.url && <CmsImage image={b.image} fallbackAlt={b.title} eager className="mb-8 w-full rounded-2xl object-cover max-h-[420px]" />}
                <ArticleCard><RichText html={b.content} /></ArticleCard>

                {(b.tags?.length ?? 0) > 0 && (
                    <div className="mt-6 flex flex-wrap gap-2">
                        {b.tags!.map((t) => <span key={t} className="rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1 text-xs text-gray-600 dark:text-gray-300">#{t}</span>)}
                    </div>
                )}
                {share && (
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">Share:</span>
                        <a className={chip} href={share.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                        <a className={chip} href={share.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
                        <a className={chip} href={share.twitter} target="_blank" rel="noopener noreferrer">X / Twitter</a>
                    </div>
                )}

                {(b.relatedBlogs?.length ?? 0) > 0 && (
                    <Block title="Related posts">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {b.relatedBlogs!.map((r) => (
                                <Link key={r.id} href={`/blog/${r.slug}`} className={`${cardClass} p-5`}>
                                    <p className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">{r.title}</p>
                                    {r.excerpt && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{r.excerpt}</p>}
                                </Link>
                            ))}
                        </div>
                    </Block>
                )}
            </PageContainer>
        </div>
    );
}
