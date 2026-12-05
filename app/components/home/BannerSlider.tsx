"use client";

import { useEffect, useRef, useState } from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import Link from "next/link";
import { track } from "@/app/lib/cms/browser";
import { isExternal, safeHref } from "@/app/lib/cms/format";
import type { Banner } from "@/app/lib/cms/types";

/** Home banner slider (CMS banners, honouring start/end dates and order on the server). */
export default function BannerSlider({ banners }: { banners: Banner[] }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const count = banners.length;
    const touchX = useRef<number | null>(null);
    const go = (next: number) => setIndex(((next % count) + count) % count);

    useEffect(() => {
        if (count < 2 || paused) return;
        const t = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
        return () => clearInterval(t);
    }, [count, paused]);

    if (count === 0) return null;

    return (
        <section
            className="w-full"
            aria-roledescription="carousel"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onKeyDown={(e) => { if (e.key === "ArrowLeft") go(index - 1); if (e.key === "ArrowRight") go(index + 1); }}
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
                if (touchX.current === null) return;
                const dx = e.changedTouches[0].clientX - touchX.current;
                touchX.current = null;
                if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
            }}
        >
            <div className="relative overflow-hidden bg-gray-100 dark:bg-gray-800">
                <div className="flex transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${index * 100}%)` }}>
                    {banners.map((b, i) => {
                        const href = b.buttonLink ? safeHref(b.buttonLink) : "";
                        const desktop = b.desktopImage?.url;
                        const mobile = b.mobileImage?.url || desktop;
                        const content = (
                            <div className="relative w-full aspect-[16/9] sm:aspect-[3/1] sm:max-h-[580px]">
                                {desktop && (
                                    <picture>
                                        {mobile && <source media="(max-width: 639px)" srcSet={mobile} />}
                                        <img src={desktop} alt={b.desktopImage?.alt || b.title} className="absolute inset-0 w-full h-full object-cover" loading="eager" decoding="async" fetchPriority={i === 0 ? "high" : "auto"} />
                                    </picture>
                                )}
                                {(b.text || b.buttonLabel) && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent flex items-center">
                                        {/* Keeps the text lined up with the rest of the page content */}
                                        <div className="w-full max-w-7xl mx-auto flex flex-col gap-3 px-6 sm:px-12">
                                            <p className="text-white text-xl sm:text-3xl font-bold max-w-lg">{b.title}</p>
                                            {b.text && <p className="text-white/90 text-sm sm:text-base max-w-md">{b.text}</p>}
                                            {b.buttonLabel && href && (
                                                <span className="self-start rounded-full bg-[#FF7626] text-white text-sm font-semibold px-5 py-2">{b.buttonLabel}</span>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                        const onClick = () => track({ type: "click", refType: "banner", refId: b.id, label: b.title });
                        return (
                            <div key={b.id} className="w-full shrink-0" aria-hidden={i !== index} role="group" aria-roledescription="slide">
                                {href ? (
                                    isExternal(href) ? (
                                        <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} tabIndex={i === index ? 0 : -1}>{content}</a>
                                    ) : (
                                        <Link href={href} onClick={onClick} tabIndex={i === index ? 0 : -1}>{content}</Link>
                                    )
                                ) : (
                                    content
                                )}
                            </div>
                        );
                    })}
                </div>

                {count > 1 && (
                    <>
                        <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} className="hidden sm:grid absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 place-items-center rounded-full bg-white/80 text-gray-900 shadow hover:bg-white">
                            <MdChevronLeft className="h-6 w-6" />
                        </button>
                        <button type="button" aria-label="Next slide" onClick={() => go(index + 1)} className="hidden sm:grid absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 place-items-center rounded-full bg-white/80 text-gray-900 shadow hover:bg-white">
                            <MdChevronRight className="h-6 w-6" />
                        </button>
                    </>
                )}

                {count > 1 && (
                    <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2">
                        {banners.map((b, i) => (
                            <button
                                key={b.id}
                                type="button"
                                aria-label={`Go to slide ${i + 1}`}
                                onClick={() => go(i)}
                                className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/60"}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}