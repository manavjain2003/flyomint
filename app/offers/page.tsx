import type { Metadata } from "next";
import Link from "next/link";
import CmsImage from "@/app/components/cms/CmsImage";
import { cardClass, Pager } from "@/app/components/cms/DetailKit";
import { EmptyState, PageContainer, PageTitle } from "@/app/components/cms/Layout";
import { formatDate } from "@/app/lib/cms/format";
import { pageParam } from "@/app/lib/cms/detail";
import { getSiteBundle, listResource } from "@/app/lib/cms/server";
import type { Offer } from "@/app/lib/cms/types";

export const metadata: Metadata = {
    title: "Offers",
    description: "Latest flight offers, coupon codes and discounts.",
    alternates: { canonical: "/offers" },
};

export default async function OffersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const page = pageParam((await searchParams).page);
    const [data, site] = await Promise.all([listResource<Offer>("offers", { limit: 24, page }), getSiteBundle()]);
    return (
        <PageContainer>
            <PageTitle eyebrow="Offers" title="Offers" intro="Latest flight offers, coupon codes and discounts." />
            {data && data.items.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {data.items.map((o) => (
                            <Link key={o.id} href={`/offers/${o.slug}`} className={cardClass}>
                                {o.image?.url && <CmsImage image={o.image} fallbackAlt={o.title} className="h-40 w-full object-cover" />}
                                <div className="p-5">
                                    {o.discount && <span className="inline-block rounded-full bg-[#FF7626]/10 px-3 py-1 text-xs font-bold text-[#FF7626]">{o.discount}</span>}
                                    <h2 className="mt-2 text-[15px] font-semibold text-gray-900 dark:text-gray-100">{o.title}</h2>
                                    {o.validTill && <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Valid till {formatDate(o.validTill, site?.theme?.dateFormat)}</p>}
                                </div>
                            </Link>
                        ))}
                    </div>
                    <Pager basePath="/offers" page={data.page} pages={data.pages} />
                </>
            ) : <EmptyState message="No offers right now. Check back soon." />}
        </PageContainer>
    );
}
