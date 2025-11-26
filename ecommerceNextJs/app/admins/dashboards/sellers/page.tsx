import SellerClientPage from './SellersPageClient';
import { getSellersList } from '@/services/admins/seller';

export default async function SellersPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getSellersList(perPage, page);
  return <SellerClientPage data={data} />;
}
