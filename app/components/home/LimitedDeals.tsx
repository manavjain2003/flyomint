import Link from "next/link";
import { HiOutlineReceiptPercent } from "react-icons/hi2";
import SectionShell from "@/app/components/cms/SectionShell";
import CopyCode from "@/app/components/cms/CopyCode";
import OfferImage from "@/app/components/cms/OfferImage";
import { formatDate } from "@/app/lib/cms/format";
import { plainText } from "@/app/lib/cms/sanitize";
import type { Offer } from "@/app/lib/cms/types";

type Props = { offers: Offer[]; heading?: string; text?: string; dateFormat?: string };

/** "Live offers": CMS offers with discount badge and a copy-able coupon code. */
export default function LimitedDeals({ offers, heading, text, dateFormat }: Props) {
    if (offers.length === 0) return null;
    return (
        <SectionShell eyebrow="Live offers" title={heading || "Deals worth grabbing."} text={text}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {offers.map((offer) => (
                    <div key={offer.id} className="group relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col transition-shadow hover:shadow-md">
                        <OfferImage offer={offer} />
                        <div className="flex flex-1 flex-col p-5">
                            <div className="flex items-start justify-between mb-4">
                                <span className="grid place-items-center w-9 h-9 rounded-full bg-[#eaf4fb]">
                                    <HiOutlineReceiptPercent className="w-4 h-4 text-[#1c8fc7]" />
                                </span>
                                {offer.discount && (
                                    <span className="rounded-full bg-[#FF7626]/10 text-[#FF7626] text-xs font-semibold px-2.5 py-1">{offer.discount}</span>
                                )}
                            </div>
                            <h3 className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
                                {/* The link covers the whole card; the coupon button sits above it */}
                                <Link href={`/offers/${offer.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-[#1c8fc7]">{offer.title}</Link>
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-5">{plainText(offer.description, 120)}</p>
                            <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3">
                                <div>
                                    {offer.couponCode && <div className="relative z-10"><CopyCode code={offer.couponCode} /></div>}
                                </div>
                                {offer.validTill && (
                                    <p className="text-[11px] text-gray-400 text-right">Valid till<br />{formatDate(offer.validTill, dateFormat)}</p>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </SectionShell>
    );
}
