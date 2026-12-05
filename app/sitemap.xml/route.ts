import { unstable_rethrow } from "next/navigation";
import { CMS_API_URL } from "@/app/lib/cms/server";

/** Serves the CMS-generated sitemap. */
export async function GET() {
    try {
        const res = await fetch(`${CMS_API_URL}/sitemap.xml`, { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        return new Response(await res.text(), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
    } catch (err) {
        unstable_rethrow(err);
        return new Response("Sitemap unavailable", { status: 503 });
    }
}
