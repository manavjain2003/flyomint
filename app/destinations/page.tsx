import type { Metadata } from "next";
import Link from "next/link";
import CmsImage from "@/app/components/cms/CmsImage";
import { cardClass, Pager } from "@/app/components/cms/DetailKit";
import { EmptyState, PageContainer, PageTitle } from "@/app/components/cms/Layout";
import { formatFare } from "@/app/lib/cms/format";
import { pageParam } from "@/app/lib/cms/detail";
import { getSiteBundle, listResource } from "@/app/lib/cms/server";
import type { Destination } from "@/app/lib/cms/types";

export const metadata: Metadata = {
    title: "Destinations",
    description: "Explore popular destinations and find the cheapest flights.",
    alternates: { canonical: "/destinations" },
};

export default async function DestinationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const page = pageParam((await searchParams).page);
    const [data, site] = await Promise.all([listResource<Destination>("destinations", { limit: 24, page }), getSiteBundle()]);
    return (
        <PageContainer>
            <PageTitle eyebrow="Destinations" title="Destinations" intro="Explore popular destinations and find the cheapest flights." />
            {data && data.items.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {data.items.map((d) => {
                            const fares = (d.cheapestFares ?? []).map((f) => Number(f.fare)).filter((n) => n > 0);
                            return (
                                <Link key={d.id} href={`/destinations/${d.slug}`} className={cardClass}>
                                    {d.bannerImage?.url && <CmsImage image={d.bannerImage} fallbackAlt={d.name} className="h-40 w-full object-cover" />}
                                    <div className="p-5">
                                        <h2 className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">{d.name}</h2>
                                        {fares.length > 0 && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Flights from <span className="font-semibold text-[#FF7626]">{formatFare(Math.min(...fares), site?.theme)}</span></p>}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                    <Pager basePath="/destinations" page={data.page} pages={data.pages} />
                </>
            ) : <EmptyState message="No destinations yet." />}
        </PageContainer>
    );
}
