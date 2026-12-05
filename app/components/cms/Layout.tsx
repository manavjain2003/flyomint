import type { ReactNode } from "react";

/** Standard page container + heading used by all CMS pages. */
export function PageContainer({ children, narrow, wide }: { children: ReactNode; narrow?: boolean; wide?: boolean }) {
    const width = narrow ? "max-w-4xl" : wide ? "max-w-[120rem] sm:px-8 lg:px-12" : "max-w-7xl";
    return <div className={`${width} w-full mx-auto px-4 sm:px-6 py-10 sm:py-14`}>{children}</div>;
}

export function PageTitle({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
    return (
        <header className="mb-10">
            {eyebrow && (
                <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#1c8fc7]/10 px-3 py-1 text-xs font-semibold text-[#0b78ad] dark:text-[#5cc0f0]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF7626]" />
                    {eyebrow}
                </p>
            )}
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight text-gray-900 dark:text-gray-100 mb-3">{title}</h1>
            <span className="block h-1 w-14 rounded-full bg-[#FF7626]" />
            {intro && <p className="mt-4 text-base text-gray-600 dark:text-gray-400 max-w-2xl">{intro}</p>}
        </header>
    );
}

/** Branded title band shared by article-style pages (about, legal pages, guides, blog posts). */
export function ArticleHeader({ eyebrow, title, meta }: { eyebrow?: string; title: string; meta?: string }) {
    return (
        <header className="relative isolate mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f2744] via-[#14395f] to-[#1c8fc7] px-6 py-10 text-white sm:px-12 sm:py-14">
            <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0 -z-10" />
            {/* Decorative flight path: purely visual, hidden from assistive tech. */}
            <svg aria-hidden="true" viewBox="0 0 320 200" fill="none" className="pointer-events-none absolute -right-4 top-0 -z-10 hidden h-full w-[55%] max-w-md sm:block">
                <path d="M20 170 C 90 20, 220 20, 300 90" stroke="#FF7626" strokeWidth="3" strokeDasharray="1 11" strokeLinecap="round" />
                <path d="M40 190 C 110 100, 200 90, 270 140" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeDasharray="1 10" strokeLinecap="round" />
                <circle cx="20" cy="170" r="8" fill="#fff" /><circle cx="20" cy="170" r="3.5" fill="#1c8fc7" />
                <circle cx="300" cy="90" r="8" fill="#fff" /><circle cx="300" cy="90" r="3.5" fill="#FF7626" />
                <g transform="translate(156 47) rotate(79) scale(1.5)">
                    <path d="M0 -10 L4 -3 L16 4 L16 7 L4 3 L3 10 L7 13 L7 15 L0 13 L-7 15 L-7 13 L-3 10 L-4 3 L-16 7 L-16 4 L-4 -3 Z" fill="#FF7626" />
                </g>
                <g fill="#fff" fillOpacity=".12"><ellipse cx="70" cy="40" rx="42" ry="9" /><ellipse cx="96" cy="32" rx="26" ry="8" /></g>
            </svg>
            <div className="max-w-2xl">
                {eyebrow && (
                    <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-100 ring-1 ring-white/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF7626]" />
                        {eyebrow}
                    </p>
                )}
                <h1 className="text-3xl font-extrabold leading-[1.1] sm:text-5xl">{title}</h1>
                {meta && <p className="mt-4 text-sm text-sky-200">{meta}</p>}
            </div>
        </header>
    );
}

/** Readable surface for long CMS content: same contrast in light and dark. */
export function ArticleCard({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <article className={`relative overflow-hidden rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm px-5 py-8 sm:px-12 sm:py-12 ${className}`}>
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FF7626] to-[#1c8fc7]" />
            {children}
        </article>
    );
}

export function PreviewBanner({ show }: { show?: boolean }) {
    if (!show) return null;
    return (
        <div className="bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-100 text-center text-xs font-semibold py-2 px-4">
            Preview mode — this draft is not public yet.
        </div>
    );
}

export function SectionHeading({ children }: { children: ReactNode }) {
    return <h2 className="mb-5 border-l-4 border-[#FF7626] pl-3 text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">{children}</h2>;
}

export function EmptyState({ message }: { message: string }) {
    return <p className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-700 p-10 text-center text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-900">{message}</p>;
}