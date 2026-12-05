import OfferStrip from "@/app/components/cms/OfferStrip";
import type { SiteBundle } from "@/app/lib/cms/types";

/** Top offer strip (Header settings) and the live announcement bar. Rendered below the fixed navbar. */
export default function SiteBanners({ site }: { site: SiteBundle | null }) {
    if (!site) return null;
    const { header, announcementBar } = site;
    const showOffer = header.showTopOfferStrip && header.topOfferText;
    if (!showOffer && !announcementBar) return null;
    return (
        <div>
            {showOffer && <OfferStrip variant="offer" text={header.topOfferText} link={header.topOfferLink} />}
            {announcementBar && <OfferStrip variant="announcement" text={announcementBar.message} link={announcementBar.link} />}
        </div>
    );
}
