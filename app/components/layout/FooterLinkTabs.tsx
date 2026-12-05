"use client";

import Link from "next/link";
import { useId, useState, type KeyboardEvent } from "react";
import type { IconType } from "react-icons";
import { MdChevronRight, MdFlight, MdFlightTakeoff, MdPlace, MdPublic } from "react-icons/md";
import { isExternal, safeHref } from "@/app/lib/cms/format";
import type { FooterLink } from "@/app/lib/cms/types";

const ICONS = { domestic: MdFlightTakeoff, international: MdPublic, airlines: MdFlight, destinations: MdPlace } satisfies Record<string, IconType>;

export type FooterTab = { key: keyof typeof ICONS; label: string; links: FooterLink[] };

const linkClass = "group flex items-center gap-1.5 rounded-lg px-2 py-2 text-[13px] text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-800 hover:text-[#1c8fc7] dark:hover:text-[#5cc0f0] hover:shadow-sm transition";

function TabLink({ link }: { link: FooterLink }) {
    const href = safeHref(link.url);
    const body = (
        <>
            <MdChevronRight aria-hidden className="h-4 w-4 shrink-0 text-gray-300 dark:text-gray-600 transition group-hover:translate-x-0.5 group-hover:text-[#FF7626]" />
            <span className="truncate">{link.label}</span>
        </>
    );
    return isExternal(href)
        ? <a href={href} target="_blank" rel="noopener noreferrer" title={link.label} className={linkClass}>{body}</a>
        : <Link href={href} title={link.label} className={linkClass}>{body}</Link>;
}

/**
 * "Popular routes / airlines / destinations" in the footer, one tab per list. Empty lists get no tab.
 * Every panel stays in the page (only hidden), so search engines still see all the links.
 */
export default function FooterLinkTabs({ tabs }: { tabs: FooterTab[] }) {
    const id = useId();
    const shown = tabs.filter((t) => t.links.length > 0);
    const [selected, setSelected] = useState<string>("");
    if (shown.length === 0) return null;
    const active = shown.some((t) => t.key === selected) ? selected : shown[0].key;

    // Left / right / Home / End move between tabs, as expected of a tab list.
    const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: shown.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const tab = shown[(next + shown.length) % shown.length];
        setSelected(tab.key);
        document.getElementById(`${id}-tab-${tab.key}`)?.focus();
    };

    return (
        <div className="mt-10 overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/40">
            <div role="tablist" aria-label="Popular links" className="flex gap-1 overflow-x-auto border-b border-gray-200 dark:border-gray-800 px-2 sm:px-4">
                {shown.map((tab, index) => {
                    const Icon = ICONS[tab.key];
                    const on = tab.key === active;
                    return (
                        <button
                            key={tab.key}
                            id={`${id}-tab-${tab.key}`}
                            type="button"
                            role="tab"
                            aria-selected={on}
                            aria-controls={`${id}-panel-${tab.key}`}
                            tabIndex={on ? 0 : -1}
                            onClick={() => setSelected(tab.key)}
                            onKeyDown={(e) => onKeyDown(e, index)}
                            className={`relative flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 sm:px-4 py-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#1c8fc7] ${on ? "text-[#1c8fc7] dark:text-[#5cc0f0]" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"}`}
                        >
                            <Icon aria-hidden className="h-4 w-4" />
                            {tab.label}
                            <span aria-hidden className={`absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-gradient-to-r from-[#1c8fc7] to-[#FF7626] transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
                        </button>
                    );
                })}
            </div>

            {shown.map((tab) => (
                <div
                    key={tab.key}
                    id={`${id}-panel-${tab.key}`}
                    role="tabpanel"
                    aria-labelledby={`${id}-tab-${tab.key}`}
                    hidden={tab.key !== active}
                    className="p-3 sm:p-4"
                >
                    <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-3 gap-y-1">
                        {tab.links.map((l) => (
                            <li key={l.url + l.label} className="min-w-0"><TabLink link={l} /></li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}
