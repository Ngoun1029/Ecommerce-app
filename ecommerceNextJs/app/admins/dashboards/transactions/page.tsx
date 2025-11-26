import { getTransactions } from '@/services/admins/Transactions';
import TransactionsClientPage from './TransactionsPageClient';

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams?: { page?: string; per_page?: string };
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const perPage = Math.max(1, Number(params?.per_page || 16));
  const data = await getTransactions(page, perPage);
  return <TransactionsClientPage data={data} />;
}
