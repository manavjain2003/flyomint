/* eslint-disable @typescript-eslint/no-explicit-any -- the booking retrieve payload is untyped */
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HiOutlineArrowPath } from "react-icons/hi2";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getAirlineFareRule } from "@/app/lib/flightsapi";
import {
    FareRuleTabs,
    mergeCombinedEntries,
    type FareRuleEntry,
} from "@/app/components/flights/FareRuleView";

/**
 * Fare rules for a retrieved booking.
 *
 * `useBookingFareRules` fetches the rules ONCE per booking, when the fare rules side panel is first
 * opened (`enabled`). My Trip shows the table format only (no timezone / refund timeline on the page).
 *
 *   RS (combined international)  -> 1 call for the whole trip
 *   ON (one way)                 -> 1 call
 *   RT (domestic round trip)     -> 1 call per flight (ON, then RT)
 *
 * TokenID / BookingID / Index / SearchType are all read from the booking retrieve response.
 */

export type FareRuleSlot = {
    loading: boolean;
    error: string | null;
    entries: FareRuleEntry[];
};

export type BookingFareRulesState = {
    journeys: any[];
    isCombined: boolean;
    /** True when TokenID / BookingID are missing or there is nothing to request. */
    missing: boolean;
    requests: { index: string | undefined; searchType: string }[];
    slots: Record<number, FareRuleSlot>;
    /** Every loaded entry, in request order (feeds the policy container). */
    entries: FareRuleEntry[];
    retry: (i: number) => void;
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

export function useBookingFareRules(booking: any, enabled = true): BookingFareRulesState {
    const journeys: any[] = booking?.Journey ?? [];
    const tokenId: string = pickField(booking, ["TokenID", "TokenId"]) || "";
    const bookingId: string = pickField(booking, ["BookingID", "BookingId"]) || "";
    const searchType: string = String(pickField(booking, ["SearchType"]) || "").toUpperCase();
    const topIndexes = toIndexList(pickField(booking, ["Index", "Indexes"]));

    const isCombined = searchType === "RS";
    const routeOf = (j: any) => `${j?.From ?? ""}-${j?.To ?? ""}`;

    // Combined international fare -> one call. One way -> one journey -> one call. Otherwise one per journey.
    const requests = (isCombined ? journeys.slice(0, 1) : journeys).map((j, i) => ({
        index: (isCombined
            ? topIndexes[0] || pickField(j, ["Index"]) || pickField(j?.FareInfo, ["Index", "B_I"])
            : pickField(j, ["Index"]) || pickField(j?.FareInfo, ["Index", "B_I"]) || topIndexes[i]) as
            | string
            | undefined,
        searchType: isCombined ? "RS" : i === 1 ? "RT" : "ON",
    }));

    const missing = !tokenId || !bookingId || requests.length === 0;

    const [slots, setSlots] = useState<Record<number, FareRuleSlot>>({});
    // Remembers what was already requested so re-renders / StrictMode never fire the same call twice.
    const requested = useRef<Set<string>>(new Set());

    async function load(i: number, force = false) {
        const req = requests[i];
        if (!req?.index) return;

        const key = `${tokenId}|${bookingId}|${req.searchType}|${req.index}`;
        if (!force && requested.current.has(key)) return;
        requested.current.add(key);

        setSlots((prev) => ({ ...prev, [i]: { loading: true, error: null, entries: prev[i]?.entries ?? [] } }));

        const res = await getAirlineFareRule({
            tokenId,
            index: [String(req.index)],
            searchType: req.searchType,
            bookingId,
        });

        if (!res.success) {
            requested.current.delete(key); // allow a retry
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
        if (missing || !enabled) return;
        requests.forEach((_, i) => load(i));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tokenId, bookingId, searchType, journeys.length, enabled]);

    const entries = requests.flatMap((_, i) => slots[i]?.entries ?? []);

    return { journeys, isCombined, missing, requests, slots, entries, retry: (i) => load(i, true) };
}

/** Side panel body. Reads the shared state; never fetches on its own. */
export default function BookingFareRules({
    rules,
    journeyIndex,
}: {
    rules: BookingFareRulesState;
    /** When set (split / one-way bookings), only this journey's fare rule is shown. */
    journeyIndex?: number;
}) {
    const { requests, slots, missing, isCombined, retry } = rules;
    const [activeTab, setActiveTab] = useState(0);

    // Just the clicked journey, or all of them. Combined (RS) has one slot for the whole trip.
    const visible: number[] =
        journeyIndex !== undefined && !isCombined && requests[journeyIndex]
            ? [journeyIndex]
            : requests.map((_, i) => i);

    if (missing || visible.length === 0 || visible.some((i) => !requests[i]?.index)) {
        return (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3 text-xs text-gray-500 dark:text-gray-400 leading-[1.5]">
                Fare rule details are not available for this booking. Please contact support for the exact fare rule
                breakdown.
            </div>
        );
    }

    const shown = visible.length > 1 ? visible[Math.min(activeTab, visible.length - 1)] : visible[0];
    const routeLabel = (i: number) => {
        const j = rules.journeys[i];
        return j?.From && j?.To ? `${j.From} - ${j.To}` : `Flight ${i + 1}`;
    };

    const slot = slots[shown];
    let body: ReactNode;
    if (!slot || slot.loading) {
        body = (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-2 text-sm text-gray-400 dark:text-gray-500">
                <AiOutlineLoading3Quarters className="w-4 h-4 animate-spin text-[#FF7626]" />
                Fetching fare rules...
            </div>
        );
    } else if (slot.error) {
        body = (
            <div className="bg-red-50 dark:bg-red-950 border border-red-100 dark:border-red-900 rounded-xl p-4 flex items-center justify-between gap-3">
                <p className="text-sm text-red-600 dark:text-red-400">{slot.error}</p>
                <button
                    type="button"
                    onClick={() => retry(shown)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 shrink-0"
                >
                    <HiOutlineArrowPath className="w-4 h-4" /> Retry
                </button>
            </div>
        );
    } else if (slot.entries.length === 0) {
        body = (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                No fare rules were returned for this flight.
            </div>
        );
    } else {
        // Table + important note + Terms & Conditions. Combined (DEL-DXB-DEL) is one slot -> no tabs.
        body = <FareRuleTabs key={shown} entries={slot.entries} showTerms />;
    }

    return (
        <div className="space-y-4">
            {visible.length > 1 && (
                <div className="flex gap-2 flex-wrap">
                    {visible.map((i, ti) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => setActiveTab(ti)}
                            className={`px-4 h-8 rounded-full text-[12px] font-bold whitespace-nowrap transition-colors ${
                                ti === activeTab
                                    ? "bg-[#FF7626] text-white"
                                    : "bg-white dark:bg-gray-900 text-[#FF7626] border border-[#FF7626]"
                            }`}
                        >
                            {routeLabel(i)}
                        </button>
                    ))}
                </div>
            )}
            {body}
        </div>
    );
}
