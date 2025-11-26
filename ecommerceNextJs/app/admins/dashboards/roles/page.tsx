import { getSellersList } from '@/services/admins/seller';
import RoleClientPage from './RolesPageClient';
import { getRolesList } from '@/services/admins/Roles';

export default async function RolesPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getRolesList(perPage, page);
  return <RoleClientPage data={data} />;
}
