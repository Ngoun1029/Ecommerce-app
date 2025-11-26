import ProductClientPage from './ProductsPageClient';
import { getProductsList } from '@/services/admins/Products';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getProductsList(perPage, page);
  return <ProductClientPage data={data} />;
}
