import FallbackImage from "@/app/components/cms/FallbackImage";
import type { Offer } from "@/app/lib/cms/types";

/** Shown when an offer has no image in the CMS (file in /public). */
const FALLBACK_IMAGE = "/fallback_11.png";

/** Picture on top of an offer card. */
export default function OfferImage({ offer }: { offer: Offer }) {
    return (
        <div className="h-40 w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#0f2744] via-[#14395f] to-[#1c8fc7]">
            <FallbackImage
                sources={[offer.image?.url, FALLBACK_IMAGE]}
                alt={offer.image?.alt || offer.title}
                className="h-full w-full object-cover"
            />
        </div>
    );
}
