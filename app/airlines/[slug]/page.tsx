import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/app/components/cms/Breadcrumbs";
import { Block, Facts, FaqBlock, RichBlock } from "@/app/components/cms/DetailKit";
import JsonLd from "@/app/components/cms/JsonLd";
import OfferImage from "@/app/components/cms/OfferImage";
import { PageContainer, PreviewBanner } from "@/app/components/cms/Layout";
import RouteCards from "@/app/components/cms/RouteCards";
import { formatDate, safeHref } from "@/app/lib/cms/format";
import { loadDetail, requireDetail } from "@/app/lib/cms/detail";
import { seoToMetadata } from "@/app/lib/cms/seo";
import { getSiteBundle } from "@/app/lib/cms/server";
import type { Airline } from "@/app/lib/cms/types";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { item, preview } = await loadDetail<Airline>("airlines", params, searchParams);
    return item ? seoToMetadata(item.seo, { preview }) : {};
}

export default async function AirlinePage({ params, searchParams }: Props) {
    const [{ item: a, preview }, site] = await Promise.all([requireDetail<Airline>("airlines", params, searchParams), getSiteBundle()]);
    const care = a.customerCare ?? {};
    return (
        <div className="flex-1 bg-slate-50 dark:bg-neutral-950">
            <PreviewBanner show={preview} />
            <JsonLd seo={a.seo} />
            <PageContainer>
                <Breadcrumbs seo={a.seo} />
                <header className="flex items-center gap-5 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 sm:p-8">
                    {a.logo?.url && <img src={a.logo.url} alt={a.logo.alt || a.name} className="h-16 w-16 sm:h-20 sm:w-20 object-contain" />}
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#0b78ad] dark:text-[#5cc0f0]">{a.type === "international" ? "International airline" : "Domestic airline"} · {a.code}</p>
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100">{a.name}</h1>
                    </div>
                </header>

                <RichBlock title={`About ${a.name}`} html={a.about} />

                <Block title="Baggage and contact">
                    <Facts items={[
                        ["Cabin baggage", a.baggage?.cabin], ["Check-in baggage", a.baggage?.checkin],
                        ["Customer care phone", care.phone], ["Customer care email", care.email], ["Website", care.website],
                    ]} />
                </Block>

                {a.webCheckin && (
                    <Block title="Web check-in">
                        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-5 py-6 sm:px-8">
                            {/^https?:\/\//i.test(a.webCheckin)
                                ? <a href={safeHref(a.webCheckin)} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#0b78ad] dark:text-[#5cc0f0] hover:underline">Open {a.name} web check-in →</a>
                                : <p className="text-sm text-gray-700 dark:text-gray-300">{a.webCheckin}</p>}
                        </div>
                    </Block>
                )}

                <RichBlock title="Cancellation and refund" html={a.cancellationRefund} />
                {(a.popularRoutes?.length ?? 0) > 0 && <Block title={`Popular ${a.name} routes`}><RouteCards routes={a.popularRoutes!} theme={site?.theme} /></Block>}

                {(a.offers?.length ?? 0) > 0 && (
                    <Block title={`${a.name} offers`}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {a.offers!.map((o) => (
                                <Link key={o.id} href={`/offers/${o.slug}`} className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden hover:shadow-md transition-shadow">
                                    <OfferImage offer={o} />
                                    <div className="p-5">
                                        <p className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">{o.title}</p>
                                        {o.couponCode && <p className="mt-2 text-xs font-mono font-semibold text-[#FF7626]">{o.couponCode}</p>}
                                        {o.validTill && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Valid till {formatDate(o.validTill, site?.theme?.dateFormat)}</p>}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </Block>
                )}
                <FaqBlock faqs={a.faqs} />
            </PageContainer>
        </div>
    );
}
