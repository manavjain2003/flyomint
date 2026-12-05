import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/app/components/cms/Breadcrumbs";
import CopyCode from "@/app/components/cms/CopyCode";
import { DetailHero, Facts, RichBlock } from "@/app/components/cms/DetailKit";
import JsonLd from "@/app/components/cms/JsonLd";
import { PageContainer, PreviewBanner } from "@/app/components/cms/Layout";
import { formatDate, formatFare } from "@/app/lib/cms/format";
import { loadDetail, requireDetail } from "@/app/lib/cms/detail";
import { seoToMetadata } from "@/app/lib/cms/seo";
import { getSiteBundle } from "@/app/lib/cms/server";
import type { Offer } from "@/app/lib/cms/types";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { item, preview } = await loadDetail<Offer>("offers", params, searchParams);
    return item ? seoToMetadata(item.seo, { preview }) : {};
}

export default async function OfferPage({ params, searchParams }: Props) {
    const [{ item: o, preview }, site] = await Promise.all([requireDetail<Offer>("offers", params, searchParams), getSiteBundle()]);
    const theme = site?.theme;
    return (
        <div className="flex-1 bg-slate-50 dark:bg-neutral-950">
            <PreviewBanner show={preview} />
            <JsonLd seo={o.seo} />
            <PageContainer narrow>
                <Breadcrumbs seo={o.seo} />
                <DetailHero eyebrow={o.offerType ? `${o.offerType} offer` : "Offer"} title={o.title} image={o.image}>
                    <div className="flex flex-wrap items-center gap-4">
                        {o.discount && <span className="rounded-full bg-[#FF7626] px-4 py-2 text-sm font-bold text-white">{o.discount}</span>}
                        {o.couponCode && <CopyCode code={o.couponCode} />}
                        <Link href="/" className="rounded-full border border-white/40 px-5 py-2 text-sm font-semibold text-white hover:bg-white/10">Book now</Link>
                    </div>
                </DetailHero>
                <div className="mt-8">
                    <Facts items={[
                        ["Valid from", o.validFrom ? formatDate(o.validFrom, theme?.dateFormat) : ""],
                        ["Valid till", o.validTill ? formatDate(o.validTill, theme?.dateFormat) : ""],
                        ["Minimum booking", o.minBookingAmount ? formatFare(o.minBookingAmount, theme) : ""],
                    ]} />
                </div>
                <RichBlock title="Offer details" html={o.description} />
                <RichBlock title="Terms and conditions" html={o.terms} />
            </PageContainer>
        </div>
    );
}
