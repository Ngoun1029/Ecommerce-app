import RequestAsSellerClientPage from './RequestAsSellersPageClient';
import { getRequestAsSellersList } from '@/services/admins/RequestAsSellers';

export default async function RequestAsSellersPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getRequestAsSellersList(perPage, page);
  return <RequestAsSellerClientPage data={data} />;
}
