import type { Metadata } from "next";
import Link from "next/link";
import CmsImage from "@/app/components/cms/CmsImage";
import { cardClass, Pager } from "@/app/components/cms/DetailKit";
import { EmptyState, PageContainer, PageTitle } from "@/app/components/cms/Layout";
import { formatDate } from "@/app/lib/cms/format";
import { pageParam } from "@/app/lib/cms/detail";
import { getSiteBundle, listResource } from "@/app/lib/cms/server";
import type { Blog } from "@/app/lib/cms/types";

export const metadata: Metadata = {
    title: "Travel Blog",
    description: "Travel tips, destination ideas and flight booking advice.",
    alternates: { canonical: "/blog" },
};

export default async function BlogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const page = pageParam((await searchParams).page);
    const [data, site] = await Promise.all([listResource<Blog>("blogs", { limit: 12, page, sort: "latest" }), getSiteBundle()]);
    return (
        <PageContainer>
            <PageTitle eyebrow="Blog" title="Travel Blog" intro="Travel tips, destination ideas and flight booking advice." />
            {data && data.items.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {data.items.map((b) => (
                            <Link key={b.id} href={`/blog/${b.slug}`} className={`${cardClass} flex flex-col`}>
                                {b.image?.url && <CmsImage image={b.image} fallbackAlt={b.title} className="h-44 w-full object-cover" />}
                                <div className="p-5 flex-1">
                                    {b.category && <p className="text-[11px] font-semibold uppercase tracking-wide text-[#1c8fc7]">{b.category}</p>}
                                    <h2 className="mt-1 text-[15px] font-semibold text-gray-900 dark:text-gray-100">{b.title}</h2>
                                    {b.excerpt && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 line-clamp-3">{b.excerpt}</p>}
                                    <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{[b.author, formatDate(b.publishAt || b.createdAt, site?.theme?.dateFormat)].filter(Boolean).join(" · ")}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                    <Pager basePath="/blog" page={data.page} pages={data.pages} />
                </>
            ) : <EmptyState message="No posts yet." />}
        </PageContainer>
    );
}
