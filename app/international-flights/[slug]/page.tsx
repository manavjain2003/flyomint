import { RouteDetailPage, routeMetadata } from "@/app/components/cms/RoutePages";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export const generateMetadata = ({ params, searchParams }: Props) => routeMetadata("international", params, searchParams);

export default function Page({ params, searchParams }: Props) {
    return <RouteDetailPage kind="international" params={params} searchParams={searchParams} />;
}
