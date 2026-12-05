import type { Metadata } from "next";
import Link from "next/link";
import { cardClass, Pager } from "@/app/components/cms/DetailKit";
import { EmptyState, PageContainer, PageTitle } from "@/app/components/cms/Layout";
import { pageParam } from "@/app/lib/cms/detail";
import { listResource } from "@/app/lib/cms/server";
import type { Airline } from "@/app/lib/cms/types";

export const metadata: Metadata = {
    title: "Airlines",
    description: "Baggage rules, web check-in and customer care for every airline we sell.",
    alternates: { canonical: "/airlines" },
};

export default async function AirlinesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const page = pageParam((await searchParams).page);
    const data = await listResource<Airline>("airlines", { limit: 48, page });
    return (
        <PageContainer>
            <PageTitle eyebrow="Airlines" title="Airlines" intro="Baggage rules, web check-in and customer care for every airline we sell." />
            {data && data.items.length > 0 ? (
                <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                        {data.items.map((a) => (
                            <Link key={a.id} href={`/airlines/${a.slug}`} className={`${cardClass} p-5 text-center`}>
                                <div className="grid place-items-center h-16 mb-3">
                                    {a.logo?.url ? <img src={a.logo.url} alt={a.logo.alt || a.name} className="max-h-14 max-w-full object-contain" loading="lazy" /> : <span className="text-2xl font-bold text-gray-300 dark:text-gray-600">{a.code}</span>}
                                </div>
                                <h2 className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">{a.name}</h2>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{a.code}</p>
                            </Link>
                        ))}
                    </div>
                    <Pager basePath="/airlines" page={data.page} pages={data.pages} />
                </>
            ) : <EmptyState message="No airlines yet." />}
        </PageContainer>
    );
}
