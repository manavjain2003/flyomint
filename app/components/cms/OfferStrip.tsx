"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { MdArrowForward, MdCampaign, MdClose, MdLocalOffer } from "react-icons/md";
import { isExternal, safeHref } from "@/app/lib/cms/format";

type Variant = "offer" | "announcement";

const DISMISS_EVENT = "strip-dismissed";
const subscribe = (onChange: () => void) => {
    window.addEventListener(DISMISS_EVENT, onChange);
    return () => window.removeEventListener(DISMISS_EVENT, onChange);
};

const LOOK: Record<Variant, { bg: string; pill: string; label: string }> = {
    offer: {
        bg: "bg-gradient-to-r from-[#0f2744] via-[#1c8fc7] to-[#0f2744]",
        pill: "bg-[#FF7626] text-white",
        label: "Offer",
    },
    announcement: {
        bg: "bg-gradient-to-r from-[#e8671c] via-[#FF7626] to-[#ff9a52]",
        pill: "bg-white text-[#c2500f]",
        label: "Update",
    },
};

/** Top strip for the header offer text and the announcement bar. Can be dismissed for the rest of the visit. */
export default function OfferStrip({ text, link, variant = "offer" }: { text: string; link?: string; variant?: Variant }) {
    const storageKey = `strip-dismissed:${variant}:${text}`;
    // Remembered for this browser session; the server always renders it visible, so there is no hydration mismatch.
    const stored = useSyncExternalStore(
        subscribe,
        () => { try { return sessionStorage.getItem(storageKey) === "1"; } catch { return false; } },
        () => false,
    );
    const [closed, setClosed] = useState(false); // covers browsers where storage is blocked
    const hidden = stored || closed;
    const look = LOOK[variant];

    if (hidden) return null;

    const href = link ? safeHref(link) : "";
    const hasLink = Boolean(href) && href !== "#";
    const Icon = variant === "offer" ? MdLocalOffer : MdCampaign;
    const cta = "inline-flex items-center gap-1 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1 text-[12px] font-semibold text-white whitespace-nowrap transition-colors";
    const ctaInner = <>Grab now <MdArrowForward className="h-3.5 w-3.5" /></>;

    return (
        <div role="region" aria-label={look.label} className={`strip-shimmer relative overflow-hidden ${look.bg} text-white`}>
            <div className="relative mx-auto flex max-w-7xl items-center justify-center gap-3 px-10 py-2.5 sm:px-12">
                <span className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${look.pill}`}>
                    <Icon className="h-3.5 w-3.5" aria-hidden />{look.label}
                </span>
                <Icon className="h-4 w-4 shrink-0 sm:hidden" aria-hidden />
                <p className="text-[13px] font-semibold leading-snug text-center">{text}</p>
                {hasLink && (isExternal(href)
                    ? <a href={href} target="_blank" rel="noopener noreferrer" className={cta}>{ctaInner}</a>
                    : <Link href={href} className={cta}>{ctaInner}</Link>)}
            </div>
            <button
                type="button"
                aria-label="Dismiss"
                onClick={() => {
                    setClosed(true);
                    try {
                        sessionStorage.setItem(storageKey, "1");
                        window.dispatchEvent(new Event(DISMISS_EVENT));
                    } catch { /* ignore */ }
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full text-white/80 hover:bg-white/15 hover:text-white transition-colors"
            >
                <MdClose className="h-4 w-4" />
            </button>
        </div>
    );
}
