import { getUsersList } from '@/services/admins/user';
import UsersPageClient from './UsersPageClient';

export default async function UsersPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getUsersList(perPage, page);
  return <UsersPageClient data={data} />;
}
