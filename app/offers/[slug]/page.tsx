import type { Metadata } from "next";
import Link from "next/link";
import CopyCode from "@/app/components/cms/CopyCode";
import { Facts, RichBlock } from "@/app/components/cms/DetailKit";
import { InfoHero, InfoLayout, SidebarCard } from "@/app/components/cms/InfoPage";
import JsonLd from "@/app/components/cms/JsonLd";
import { formatDate, formatFare } from "@/app/lib/cms/format";
import { loadDetail, requireDetail } from "@/app/lib/cms/detail";
import { seoToMetadata } from "@/app/lib/cms/seo";
import { getInfoSidebar, getSiteBundle } from "@/app/lib/cms/server";
import { plainText } from "@/app/lib/cms/sanitize";
import type { Offer } from "@/app/lib/cms/types";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { item, preview } = await loadDetail<Offer>("offers", params, searchParams);
    return item ? seoToMetadata(item.seo, { preview }) : {};
}

export default async function OfferPage({ params, searchParams }: Props) {
    const { slug } = await params;
    const [{ item: o, preview }, site, side] = await Promise.all([
        requireDetail<Offer>("offers", params, searchParams), getSiteBundle(), getInfoSidebar(undefined, slug),
    ]);
    const theme = site?.theme;
    const subtitle = plainText(o.description, 150) || undefined;
    return (
        <>
            <JsonLd seo={o.seo} />
            <InfoLayout
                preview={preview}
                seo={o.seo}
                hero={
                    <InfoHero eyebrow={o.offerType ? `${o.offerType} offer` : "Offer"} title={o.title} subtitle={subtitle} image={o.image}>
                        <div className="flex flex-wrap items-center gap-4">
                            {o.discount && <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#c2410c]">{o.discount}</span>}
                            {o.couponCode && <span className="inline-flex rounded-full bg-white p-1"><CopyCode code={o.couponCode} /></span>}
                            <Link href="/" className="rounded-full border border-white/60 px-5 py-2 text-sm font-semibold text-white hover:bg-white/10">Book now</Link>
                        </div>
                    </InfoHero>
                }
                sidebar={
                    <>
                        <SidebarCard title="Other offers" links={side.offers} tone="accent" />
                        <SidebarCard title="Special fares" links={side.specialFares} />
                        <SidebarCard title="Domestic airlines" links={side.airlines} />
                    </>
                }
            >
                <Facts items={[
                    ["Valid from", o.validFrom ? formatDate(o.validFrom, theme?.dateFormat) : ""],
                    ["Valid till", o.validTill ? formatDate(o.validTill, theme?.dateFormat) : ""],
                    ["Minimum booking", o.minBookingAmount ? formatFare(o.minBookingAmount, theme) : ""],
                ]} />
                <RichBlock title="Offer details" html={o.description} />
                <RichBlock title="Terms and conditions" html={o.terms} />
            </InfoLayout>
        </>
    );
}
