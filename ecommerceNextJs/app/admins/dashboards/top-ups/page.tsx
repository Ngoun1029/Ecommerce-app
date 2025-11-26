import { getTopUps } from '@/services/admins/TopUps';
import TopUpsClientPage from './TopUpsPageClient';

export default async function TopUpsPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getTopUps(perPage, page);
  return <TopUpsClientPage data={data} />;
}
