import BuyerClientPage from './BuyersPageClient';
import { getBuyersList } from '@/services/admins/buyers';

export default async function BuyersPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getBuyersList(perPage, page);
  return <BuyerClientPage data={data} />;
}
