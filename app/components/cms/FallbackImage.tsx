"use client";

import { useState, type ReactNode } from "react";

type Props = {
    /** Tried in order; empty entries and images that fail to load are skipped. */
    sources: (string | undefined)[];
    alt: string;
    className?: string;
    /** Shown when none of the sources loads. */
    children?: ReactNode;
};

/** An image with backups, e.g. the CMS upload followed by a fallback file from /public. */
export default function FallbackImage({ sources, alt, className, children = null }: Props) {
    const [failed, setFailed] = useState<string[]>([]);
    const src = sources.find((s): s is string => Boolean(s) && !failed.includes(s as string));
    const markFailed = (bad: string) => setFailed((list) => (list.includes(bad) ? list : [...list, bad]));
    if (!src) return children;

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            key={src}
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onError={() => markFailed(src)}
            // An image that broke before the page became interactive never fires onError.
            ref={(img) => { if (img?.complete && img.naturalWidth === 0) markFailed(src); }}
            className={className}
        />
    );
}
