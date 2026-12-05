"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MdCampaign, MdChevronRight, MdClose, MdFlight, MdLocalOffer } from "react-icons/md";
import { isExternal, safeHref } from "@/app/lib/cms/format";

type Variant = "offer" | "announcement";

const DISMISS_EVENT = "strip-dismissed";
const subscribe = (onChange: () => void) => {
    window.addEventListener(DISMISS_EVENT, onChange);
    return () => window.removeEventListener(DISMISS_EVENT, onChange);
};

const LOOK: Record<Variant, { bg: string; pill: string; label: string; highlight: string; arrow: string }> = {
    offer: {
        bg: "bg-gradient-to-r from-[#062a63] via-[#0b4a94] to-[#062a63]",
        pill: "border-[#2b8be0]/60 bg-gradient-to-r from-[#0a66bd] to-[#0b519b] text-white",
        label: "Special Offer",
        highlight: "text-[#ffc928]",
        arrow: "text-[#0a2f66]",
    },
    announcement: {
        bg: "bg-gradient-to-r from-[#c9540f] via-[#f5711f] to-[#c9540f]",
        pill: "border-white/40 bg-white/15 text-white",
        label: "Update",
        highlight: "text-[#fff1a8]",
        arrow: "text-[#c2500f]",
    },
};

// Soft cloud shapes drawn with CSS, so no image file is needed.
const CLOUDS = [
    "radial-gradient(ellipse 160px 34px at 4% 100%, rgba(120,190,255,0.45), transparent 70%)",
    "radial-gradient(ellipse 120px 42px at 17% 20%, rgba(120,190,255,0.28), transparent 70%)",
    "radial-gradient(ellipse 220px 30px at 24% 105%, rgba(120,190,255,0.35), transparent 70%)",
    "radial-gradient(ellipse 200px 36px at 68% 110%, rgba(120,190,255,0.25), transparent 70%)",
    "radial-gradient(ellipse 180px 40px at 88% 10%, rgba(120,190,255,0.25), transparent 70%)",
    "radial-gradient(ellipse 240px 32px at 97% 100%, rgba(120,190,255,0.40), transparent 70%)",
].join(",");

const WAVE = 108; // length of one S-bend in px
const SPEED = 90; // plane speed in px per second

/** Snake-shaped route that fills the given width. */
function wavePath(width: number) {
    const start = 12;
    const length = width - start * 2;
    const bends = Math.max(1, Math.round(length / WAVE));
    const step = length / bends;
    let d = `M${start} 14`;
    for (let i = 0; i < bends; i++) {
        const x = start + i * step;
        const y = i % 2 === 0 ? 2 : 26; // alternate up and down
        d += ` C ${x + step / 3} ${y}, ${x + (step * 2) / 3} ${y}, ${x + step} 14`;
    }
    return d;
}

/** Plane flying along a wavy path, left to right, in a loop. Measures its space so it always reaches the close button. */
function FlightTrail() {
    const ref = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const path = wavePath(width);
    const duration = `${Math.max(3, width / SPEED).toFixed(1)}s`;

    return (
        <div ref={ref} aria-hidden className="relative hidden lg:block h-7 min-w-0">
            {width > 80 && (
                <svg width={width} height="28" fill="none" className="absolute left-0 top-0">
                    <path d={path} stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="5 5" strokeLinecap="round" />
                    <g key={width} className="motion-reduce:hidden">
                        {/* The icon points up, so turn it to face the direction of travel and center it on the path. */}
                        <MdFlight x={-11} y={-11} size={22} style={{ transform: "rotate(90deg)", transformOrigin: "0 0" }} />
                        <animateMotion path={path} dur={duration} repeatCount="indefinite" rotate="auto" />
                        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.95;1" dur={duration} repeatCount="indefinite" />
                    </g>
                </svg>
            )}
        </div>
    );
}

// Matches discounts such as "20% OFF", "₹500 off" or "$50".
const DISCOUNT = /(\d+(?:\.\d+)?\s?%(?:\s*off\b)?|(?:₹|\$|Rs\.?)\s?\d[\d,]*(?:\s*off\b)?)/gi;

/** Splits the text and makes any discount larger and coloured. */
function highlightDiscount(text: string, className: string) {
    // With a capturing group, split() puts the matches at the odd indexes.
    return text.split(DISCOUNT).map((part, i) =>
        i % 2 === 1 ? (
            <strong key={i} className={`text-[1.2em] font-extrabold uppercase ${className}`}>{part}</strong>
        ) : (
            part
        ),
    );
}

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
    const cta = `grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white shadow-md transition-transform hover:scale-110 ${look.arrow}`;
    const ctaIcon = <MdChevronRight className="h-4 w-4" aria-hidden />;

    return (
        <div role="region" aria-label={look.label} className={`relative overflow-hidden ${look.bg} text-white`}>
            <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: CLOUDS }} />

            <div className="relative grid min-h-[40px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center py-1 pl-4 pr-11 lg:gap-x-6">
                {/* Empty column that keeps the offer centered */}
                <span aria-hidden />

                <div className="flex items-center justify-center gap-3 md:gap-7">
                    {/* Badge */}
                    <span className={`hidden md:inline-flex shrink-0 items-center gap-2 rounded-full border py-0.5 pl-2.5 pr-3 text-xs font-bold uppercase tracking-wide ${look.pill}`}>
                        <Icon className="h-4 w-4" aria-hidden />
                        {look.label}
                    </span>
                    <Icon className="h-4 w-4 shrink-0 md:hidden" aria-hidden />

                    {/* Divider */}
                    <span aria-hidden className="hidden md:block h-5 w-px shrink-0 bg-white/70" />

                    {/* Text and arrow */}
                    <div className="flex items-center gap-3 md:gap-4">
                        <p className="text-[13px] sm:text-sm md:text-base font-medium leading-snug">
                            {highlightDiscount(text, look.highlight)}
                        </p>
                        {hasLink && (isExternal(href)
                            ? <a href={href} target="_blank" rel="noopener noreferrer" aria-label="View offer details" className={cta}>{ctaIcon}</a>
                            : <Link href={href} aria-label="View offer details" className={cta}>{ctaIcon}</Link>)}
                    </div>
                </div>

                <FlightTrail />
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
                className="absolute right-2 top-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full text-white hover:bg-white/15 transition-colors"
            >
                <MdClose className="h-4 w-4" />
            </button>
        </div>
    );
}