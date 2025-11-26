import OrderClientPage from './OrdersPageClient';
import { getOrdersList } from '@/services/admins/Orders';

export default async function OrdersPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getOrdersList(page, perPage);
  return <OrderClientPage data={data} />;
}
