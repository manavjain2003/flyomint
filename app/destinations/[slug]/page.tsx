import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/app/components/cms/Breadcrumbs";
import { Block, DetailHero, Facts, FaqBlock, RichBlock } from "@/app/components/cms/DetailKit";
import JsonLd from "@/app/components/cms/JsonLd";
import { PageContainer, PreviewBanner } from "@/app/components/cms/Layout";
import RouteCards from "@/app/components/cms/RouteCards";
import { formatFare } from "@/app/lib/cms/format";
import { loadDetail, requireDetail } from "@/app/lib/cms/detail";
import { seoToMetadata } from "@/app/lib/cms/seo";
import { getSiteBundle } from "@/app/lib/cms/server";
import type { Destination } from "@/app/lib/cms/types";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { item, preview } = await loadDetail<Destination>("destinations", params, searchParams);
    return item ? seoToMetadata(item.seo, { preview }) : {};
}

export default async function DestinationPage({ params, searchParams }: Props) {
    const [{ item: d, preview }, site] = await Promise.all([requireDetail<Destination>("destinations", params, searchParams), getSiteBundle()]);
    const theme = site?.theme;
    const fares = (d.cheapestFares ?? []).filter((f) => Number(f.fare) > 0);
    return (
        <div className="flex-1 bg-slate-50 dark:bg-neutral-950">
            <PreviewBanner show={preview} />
            <JsonLd seo={d.seo} />
            <PageContainer>
                <Breadcrumbs seo={d.seo} />
                <DetailHero eyebrow={d.kind === "country" ? "Country" : "Destination"} title={d.heading || d.name} image={d.bannerImage} />
                <RichBlock title={`About ${d.name}`} html={d.description} />

                {fares.length > 0 && (
                    <Block title={`Cheapest flights to ${d.name}`}>
                        <Facts items={fares.map((f) => [`From ${f.fromCity?.name ?? "—"}`, formatFare(f.fare, theme)])} />
                    </Block>
                )}
                {(d.popularRoutes?.length ?? 0) > 0 && <Block title={`Popular routes to ${d.name}`}><RouteCards routes={d.popularRoutes!} theme={theme} /></Block>}

                {(d.airlines?.length ?? 0) > 0 && (
                    <Block title="Airlines flying here">
                        <div className="flex flex-wrap gap-3">
                            {d.airlines!.map((a) => (
                                <Link key={a.id} href={`/airlines/${a.slug}`} className="inline-flex items-center gap-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2 text-sm font-semibold text-gray-900 dark:text-gray-100 hover:border-gray-300">
                                    {a.logo?.url && <img src={a.logo.url} alt="" className="h-5 w-5 object-contain" />}{a.name}
                                </Link>
                            ))}
                        </div>
                    </Block>
                )}

                <RichBlock title="Best time to visit" html={d.bestTimeToVisit} />
                <RichBlock title="Travel tips" html={d.travelTips} />
                <FaqBlock faqs={d.faqs} />
            </PageContainer>
        </div>
    );
}
