/* eslint-disable @typescript-eslint/no-explicit-any -- the booking retrieve payload is untyped */
"use client";

import { useEffect, useState } from "react";
import { HiOutlineArrowPath } from "react-icons/hi2";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getAirlineFareRule } from "@/app/lib/flightsapi";
import {
    FareRuleSrp,
    mergeCombinedEntries,
    type FareRuleEntry,
} from "@/app/components/flights/FareRuleView";

/**
 * Fare rules for a retrieved booking. Same logic as the search page (timeline first, text table as the
 * fallback) but the Terms & Conditions are always shown.
 *
 * TokenID / BookingID / Index / SearchType are all read from the booking retrieve response.
 */

type Slot = {
    loading: boolean;
    error: string | null;
    entries: FareRuleEntry[];
};

function pickField(obj: any, keys: string[]): any {
    if (!obj || typeof obj !== "object") return undefined;
    for (const k of keys) {
        const found = Object.keys(obj).find((ok) => ok.toLowerCase() === k.toLowerCase());
        if (found !== undefined && obj[found] !== undefined && obj[found] !== null && obj[found] !== "") {
            return obj[found];
        }
    }
    return undefined;
}

function toIndexList(v: any): string[] {
    if (!v) return [];
    if (Array.isArray(v)) return v.map((x) => String(x)).filter(Boolean);
    return [String(v)];
}

export default function BookingFareRules({ booking }: { booking: any }) {
    const journeys: any[] = booking?.Journey ?? [];
    const tokenId: string = pickField(booking, ["TokenID", "TokenId"]) || "";
    const bookingId: string = pickField(booking, ["BookingID", "BookingId"]) || "";
    const searchType: string = String(pickField(booking, ["SearchType"]) || "").toUpperCase();
    const topIndexes = toIndexList(pickField(booking, ["Index", "Indexes"]));

    const isCombined = searchType === "RS";
    const routeOf = (j: any) => `${j?.From ?? ""}-${j?.To ?? ""}`;

    // Combined international fare -> one call. Otherwise one call per journey (ON, then RT).
    const requests = (isCombined ? journeys.slice(0, 1) : journeys).map((j, i) => ({
        index: isCombined
            ? topIndexes[0] || pickField(j, ["Index"])
            : pickField(j, ["Index"]) || pickField(j?.FareInfo, ["Index"]) || topIndexes[i],
        searchType: isCombined ? "RS" : i === 1 ? "RT" : "ON",
    }));

    const missing = !tokenId || !bookingId || requests.length === 0 || requests.some((r) => !r.index);

    const [slots, setSlots] = useState<Record<number, Slot>>({});

    async function load(i: number) {
        const req = requests[i];
        setSlots((prev) => ({ ...prev, [i]: { loading: true, error: null, entries: prev[i]?.entries ?? [] } }));

        const res = await getAirlineFareRule({
            tokenId,
            index: [String(req.index)],
            searchType: req.searchType,
            bookingId,
        });

        if (!res.success) {
            setSlots((prev) => ({
                ...prev,
                [i]: { loading: false, error: res.message || "Could not fetch fare rules.", entries: [] },
            }));
            return;
        }

        const all = (res.rules ?? []) as FareRuleEntry[];
        let entries: FareRuleEntry[];
        if (isCombined) {
            entries = mergeCombinedEntries(all, journeys.map(routeOf));
        } else {
            const route = routeOf(journeys[i]).toUpperCase();
            const matching = all.filter((e) => (e.originDestination || "").toUpperCase() === route);
            const picked = matching.length > 0 ? matching : all.length > 0 ? [all[i] ?? all[0]] : [];
            entries = picked.map((e) => ({ ...e, originDestination: routeOf(journeys[i]) }));
        }

        setSlots((prev) => ({ ...prev, [i]: { loading: false, error: null, entries } }));
    }

    useEffect(() => {
        if (missing) return;
        requests.forEach((_, i) => load(i));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tokenId, bookingId, searchType, journeys.length]);

    if (missing) {
        return (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3 text-xs text-gray-500 dark:text-gray-400 leading-[1.5]">
                Fare rule details are not available for this booking. Please contact support for the exact fare rule
                breakdown.
            </div>
        );
    }

    return (
        <div className="space-y-5">
            {requests.map((_, i) => {
                const slot = slots[i];
                if (!slot || slot.loading) {
                    return (
                        <div
                            key={i}
                            className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500"
                        >
                            <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin text-[#FF7626]" />
                            Fetching fare rules...
                        </div>
                    );
                }
                if (slot.error) {
                    return (
                        <div
                            key={i}
                            className="bg-red-50 dark:bg-red-950 border border-red-100 dark:border-red-900 rounded-xl p-4 flex items-center justify-between gap-3"
                        >
                            <p className="text-sm text-red-600 dark:text-red-400">{slot.error}</p>
                            <button
                                type="button"
                                onClick={() => load(i)}
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 shrink-0"
                            >
                                <HiOutlineArrowPath className="w-4 h-4" /> Retry
                            </button>
                        </div>
                    );
                }
                if (slot.entries.length === 0) {
                    return (
                        <div
                            key={i}
                            className="rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3 text-xs text-gray-500 dark:text-gray-400"
                        >
                            No fare rules were returned for this flight.
                        </div>
                    );
                }
                return (
                    <div key={i} className="space-y-4">
                        {slot.entries.map((entry, ei) => (
                            <FareRuleSrp key={ei} entry={entry} showTerms />
                        ))}
                    </div>
                );
            })}
        </div>
    );
}
