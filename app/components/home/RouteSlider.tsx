"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi";

const AUTO_SCROLL_MS = 3500;
const TOUCH_RESUME_MS = 4000;

/**
 * One row of cards that can be swiped or scrolled, with previous / next buttons. It advances by one card on its own,
 * and stops while the pointer or keyboard focus is on it, just after a touch, or if reduced motion is preferred.
 */
export default function RouteSlider({ label, children }: { label: string; children: ReactNode[] }) {
    const track = useRef<HTMLUListElement>(null);
    const touchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [touched, setTouched] = useState(false);
    const [scrollable, setScrollable] = useState(false);

    /** Moves one card forward or back, wrapping around at either end. */
    const move = useCallback((direction: 1 | -1) => {
        const el = track.current;
        const card = el?.firstElementChild as HTMLElement | null;
        if (!el || !card) return;
        const step = card.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
        const max = el.scrollWidth - el.clientWidth;
        if (direction === 1 && el.scrollLeft >= max - 2) el.scrollTo({ left: 0, behavior: "smooth" });
        else if (direction === -1 && el.scrollLeft <= 2) el.scrollTo({ left: max, behavior: "smooth" });
        else el.scrollBy({ left: direction * step, behavior: "smooth" });
    }, []);

    // Buttons and auto scroll are only needed when the cards do not all fit.
    useEffect(() => {
        const el = track.current;
        if (!el) return;
        const observer = new ResizeObserver(() => setScrollable(el.scrollWidth - el.clientWidth > 2));
        observer.observe(el);
        return () => observer.disconnect();
    }, [children.length]);

    const paused = hovered || focused || touched;
    useEffect(() => {
        if (!scrollable || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = setInterval(() => move(1), AUTO_SCROLL_MS);
        return () => clearInterval(timer);
    }, [scrollable, paused, move]);

    useEffect(() => () => clearTimeout(touchTimer.current), []);

    const holdForTouch = () => {
        clearTimeout(touchTimer.current);
        setTouched(true);
    };
    const releaseTouch = () => {
        clearTimeout(touchTimer.current);
        touchTimer.current = setTimeout(() => setTouched(false), TOUCH_RESUME_MS);
    };

    const arrow = "grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:border-[#1c8fc7] hover:text-[#1c8fc7] transition-colors";

    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label={label}
            // Mouse only: a tap also fires "enter" but never "leave", which would stop the slider for good.
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
            onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
            onTouchStart={holdForTouch}
            onTouchEnd={releaseTouch}
            onTouchCancel={releaseTouch}
        >
            <ul ref={track} className="no-scrollbar flex gap-5 overflow-x-auto snap-x snap-mandatory py-1">
                {children.map((child, i) => (
                    <li key={i} className="shrink-0 snap-start basis-[85%] sm:basis-[calc((100%-1.25rem)/2)] lg:basis-[calc((100%-2.5rem)/3)]">
                        {child}
                    </li>
                ))}
            </ul>
            {scrollable && (
                <div className="mt-5 flex justify-end gap-2">
                    <button type="button" aria-label="Previous routes" onClick={() => move(-1)} className={arrow}><HiOutlineChevronLeft className="h-5 w-5" /></button>
                    <button type="button" aria-label="Next routes" onClick={() => move(1)} className={arrow}><HiOutlineChevronRight className="h-5 w-5" /></button>
                </div>
            )}
        </div>
    );
}
