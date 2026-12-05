"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MdFlight } from "react-icons/md";
import { formatFare } from "@/app/lib/cms/format";
import type { RouteCard, SiteTheme } from "@/app/lib/cms/types";

const apiDate = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

type Endpoints = { from?: string; to?: string; fromCity?: string; toCity?: string };

/** A card that runs a flight search for the route. The date is picked on click so cached pages never go stale. */
export function SearchCard({ from, to, fromCity, toCity, className, children }: Endpoints & { className?: string; children: ReactNode }) {
    const router = useRouter();
    const go = () => {
        if (!from || !to) return;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const params = new URLSearchParams({
            from, to,
            fromCity: fromCity || from,
            toCity: toCity || to,
            departureDate: apiDate(tomorrow),
            tripType: "oneway",
            adults: "1", children: "0", infants: "0",
            cabinClass: "economy",
            specialFare: "regular",
            direct: "0",
        });
        router.push(`/flights-results?${params.toString()}`);
    };
    return (
        <button type="button" onClick={go} className={`text-left w-full ${className ?? ""}`}>
            {children}
        </button>
    );
}

/** Shown when a route has no image in the CMS (file in /public). */
const FALLBACK_IMAGE = "/fallback_image.png";

/** Picture on top of a route card: the CMS image, else the fallback image, else the destination code. */
function RouteImage({ route }: { route: RouteCard }) {
    const sources = [route.image?.url, FALLBACK_IMAGE].filter((src): src is string => Boolean(src));
    const [failed, setFailed] = useState<string[]>([]);
    const src = sources.find((s) => !failed.includes(s));
    const markFailed = (bad: string) => setFailed((list) => (list.includes(bad) ? list : [...list, bad]));

    return (
        <div className="relative h-40 w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#0f2744] via-[#14395f] to-[#1c8fc7]">
            {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    key={src}
                    src={src}
                    alt={(src !== FALLBACK_IMAGE && route.image?.alt) || `${route.to.name} flights`}
                    loading="lazy"
                    decoding="async"
                    onError={() => markFailed(src)}
                    // An image that broke before the page became interactive never fires onError.
                    ref={(img) => { if (img?.complete && img.naturalWidth === 0) markFailed(src); }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            ) : (
                <span aria-hidden className="grid h-full w-full place-items-center text-4xl font-extrabold tracking-widest text-white/30">{route.to.code}</span>
            )}
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                <MdFlight className="h-3.5 w-3.5 rotate-90" aria-hidden />{route.type}
            </span>
        </div>
    );
}

/** One route: picture, cities and fare. Clicking it searches flights. */
export function RouteCardItem({ route: r, theme }: { route: RouteCard; theme?: SiteTheme | null }) {
    return (
        <SearchCard
            from={r.from.code}
            to={r.to.code}
            fromCity={r.from.name}
            toCity={r.to.name}
            className="group flex h-full flex-col overflow-hidden bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 cursor-pointer hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-600 transition-shadow"
        >
            <RouteImage route={r} />
            <div className="w-full flex-1 p-5">
                <p className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 group-hover:text-[#1c8fc7] transition-colors">
                    {r.from.name} <span className="text-gray-400 dark:text-gray-500">→</span> {r.to.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{r.from.code} – {r.to.code}</p>
                {r.fare !== null && (
                    <p className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
                        {theme?.fareLabel || "Starting from"} <span className="block text-lg font-bold text-[#FF7626]">{formatFare(r.fare, theme)}</span>
                    </p>
                )}
            </div>
        </SearchCard>
    );
}

export default function RouteCards({ routes, theme }: { routes: RouteCard[]; theme?: SiteTheme | null }) {
    if (routes.length === 0) return null;
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {routes.map((r) => <RouteCardItem key={r.id} route={r} theme={theme} />)}
        </div>
    );
}
