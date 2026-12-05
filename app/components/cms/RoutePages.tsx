import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/app/components/cms/Breadcrumbs";
import { Block, DetailHero, Facts, FaqBlock, Pager, RichBlock } from "@/app/components/cms/DetailKit";
import JsonLd from "@/app/components/cms/JsonLd";
import { EmptyState, PageContainer, PageTitle, PreviewBanner } from "@/app/components/cms/Layout";
import RouteCards, { SearchCard } from "@/app/components/cms/RouteCards";
import BannerSlider from "@/app/components/home/BannerSlider";
import { formatFare, safeHref } from "@/app/lib/cms/format";
import { loadDetail, pageParam } from "@/app/lib/cms/detail";
import { seoToMetadata } from "@/app/lib/cms/seo";
import { getBanners, getSiteBundle, listResource } from "@/app/lib/cms/server";
import type { Route, RouteCard } from "@/app/lib/cms/types";

type Kind = "domestic" | "international";
type Params = Promise<{ slug: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const COPY: Record<Kind, { title: string; intro: string; path: string }> = {
    domestic: { title: "Domestic Flights", intro: "Popular flight routes within India with live fares.", path: "/domestic-flights" },
    international: { title: "International Flights", intro: "Popular international flight routes with live fares.", path: "/international-flights" },
};

export function routeListMetadata(kind: Kind): Metadata {
    return { title: COPY[kind].title, description: COPY[kind].intro, alternates: { canonical: COPY[kind].path } };
}

export async function RouteListPage({ kind, searchParams }: { kind: Kind; searchParams: SearchParams }) {
    const page = pageParam((await searchParams).page);
    const [data, banners, site] = await Promise.all([listResource<RouteCard>("routes", { type: kind, limit: 24, page }), getBanners(kind), getSiteBundle()]);
    return (
        <>
        <BannerSlider banners={banners} />
        <PageContainer>
            <PageTitle eyebrow="Flights" title={COPY[kind].title} intro={COPY[kind].intro} />
            {data && data.items.length > 0 ? (
                <>
                    <RouteCards routes={data.items} theme={site?.theme} />
                    <Pager basePath={COPY[kind].path} page={data.page} pages={data.pages} />
                </>
            ) : <EmptyState message="No routes available yet." />}
        </PageContainer>
        </>
    );
}

export async function routeMetadata(kind: Kind, params: Params, searchParams: SearchParams): Promise<Metadata> {
    const { item, preview } = await loadDetail<Route>("routes", params, searchParams);
    return item && item.type === kind ? seoToMetadata(item.seo, { preview }) : {};
}

export async function RouteDetailPage({ kind, params, searchParams }: { kind: Kind; params: Params; searchParams: SearchParams }) {
    const [{ item: route, preview }, site] = await Promise.all([loadDetail<Route>("routes", params, searchParams), getSiteBundle()]);
    if (!route || route.type !== kind) notFound();
    const theme = site?.theme;
    const from = route.fromCity, to = route.toCity;

    const flights = route.popularFlights ?? [];
    // CMS theme setting "Show fare on route pages".
    const showFare = theme?.showFareOnRoutePages !== false;
    const cards = (list: RouteCard[]) => (showFare ? list : list.map((r) => ({ ...r, fare: null })));
    const flightColumns = ["Airline", "Flight", "Departs", "Arrives", "Duration", ...(showFare ? ["Fare"] : [])];
    return (
        <div className="flex-1 bg-slate-50 dark:bg-neutral-950">
            <PreviewBanner show={preview} />
            <JsonLd seo={route.seo} />
            <PageContainer>
                <Breadcrumbs seo={route.seo} />
                <DetailHero eyebrow={kind === "international" ? "International flights" : "Domestic flights"} title={route.heading || route.name} image={route.bannerImage}>
                    <div className="flex flex-wrap items-center gap-4">
                        {showFare && route.cheapestFare !== null && (
                            <p className="text-sm text-sky-100">
                                {theme?.fareLabel || "Starting from"} <span className="block text-3xl font-bold text-white">{formatFare(route.cheapestFare, theme)}</span>
                            </p>
                        )}
                        {from?.code && to?.code && (
                            <SearchCard from={from.code} to={to.code} fromCity={from.name} toCity={to.name}
                                className="!w-auto rounded-full bg-[#FF7626] hover:bg-[#e8671c] px-6 py-3 text-sm font-semibold text-white shadow-lg transition-colors">
                                Search {from.code} → {to.code} flights
                            </SearchCard>
                        )}
                    </div>
                </DetailHero>

                <RichBlock title={`About ${route.name}`} html={route.description} />

                <Block title="Route at a glance">
                    <Facts items={[
                        ["Duration", route.duration], ["Distance", route.distance],
                        ["Flights per day", route.flightsPerDay], ["First flight", route.firstFlight],
                        ["Last flight", route.lastFlight], ["Best time to book", route.bestTimeToBook],
                    ]} />
                </Block>

                {flights.length > 0 && (
                    <Block title="Popular flights">
                        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                            <table className="w-full text-sm text-left">
                                <thead className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                                    <tr>{flightColumns.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                                </thead>
                                <tbody className="text-gray-900 dark:text-gray-100">
                                    {flights.map((f, i) => (
                                        <tr key={i} className="border-b last:border-0 border-gray-100 dark:border-gray-800">
                                            <td className="px-4 py-3 font-medium">{f.airline}</td><td className="px-4 py-3">{f.flightNumber}</td>
                                            <td className="px-4 py-3">{f.departure}</td><td className="px-4 py-3">{f.arrival}</td>
                                            <td className="px-4 py-3">{f.duration}</td>
                                            {showFare && <td className="px-4 py-3 font-semibold text-[#FF7626]">{f.fare ? formatFare(f.fare, theme) : ""}</td>}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Block>
                )}

                {(route.airlines?.length ?? 0) > 0 && (
                    <Block title="Airlines on this route">
                        <div className="flex flex-wrap gap-3">
                            {route.airlines!.map((a) => (
                                <Link key={a.id} href={`/airlines/${a.slug}`} className="inline-flex items-center gap-2 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-2 text-sm font-semibold text-gray-900 dark:text-gray-100 hover:border-gray-300">
                                    {a.logo?.url && <img src={a.logo.url} alt="" className="h-5 w-5 object-contain" />}{a.name}
                                </Link>
                            ))}
                        </div>
                    </Block>
                )}

                {route.deals.length > 0 && (
                    <Block title="Deals on this route">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {route.deals.map((d) => (
                                <Link key={d.id} href={safeHref(d.link)} className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-5 hover:shadow-md transition-shadow">
                                    <p className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">{d.title}</p>
                                    {d.fare !== null && <p className="mt-2 text-lg font-bold text-[#FF7626]">{formatFare(d.fare, theme)}</p>}
                                </Link>
                            ))}
                        </div>
                    </Block>
                )}

                {route.relatedRoutes.length > 0 && <Block title="Return flights"><RouteCards routes={cards(route.relatedRoutes)} theme={theme} /></Block>}
                {route.nearbyRoutes.length > 0 && <Block title={`More flights to ${to?.name ?? "this city"}`}><RouteCards routes={cards(route.nearbyRoutes)} theme={theme} /></Block>}
                {route.popularFromCity.length > 0 && <Block title={`Popular flights from ${from?.name ?? "this city"}`}><RouteCards routes={cards(route.popularFromCity)} theme={theme} /></Block>}

                <RichBlock title="Travel information" html={route.seoText} />
                <FaqBlock faqs={route.faqs} />
            </PageContainer>
        </div>
    );
}
