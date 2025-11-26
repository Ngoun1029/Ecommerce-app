import { getBannersList } from '@/services/admins/Banners';
import BannersClientPage from './BannersPageClient';

export default async function BannersPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getBannersList(perPage, page);
  return <BannersClientPage data={data} />;
}
