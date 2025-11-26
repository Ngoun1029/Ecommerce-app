// Buyer account orders list (client-side helper)
// Uses internal Next.js API route to avoid exposing backend paths and to include auth cookies safely.
export async function listOrders(
  page = 1,
  per_page = 5,
  signal?: AbortSignal,
): Promise<{
  orders: unknown[];
  metadata?: Record<string, unknown> | null;
}> {
  const p = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const pp = Number.isFinite(per_page) && per_page > 0 ? Math.floor(per_page) : 5;
  const params = new URLSearchParams({ page: String(p), per_page: String(pp) });
  // Call internal API route which proxies authenticated buyer orders
  const res = await fetch(`/api/account/orders?${params.toString()}` , {
    method: 'GET',
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    signal,
    cache: 'no-store',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json && (json.message || json.error)) || 'Failed to load orders';
    throw new Error(String(msg));
  }
  const ordersRaw = (json && (json.orders || json.data || [])) as unknown[];
  const metadataRaw = (json && (json.metadata || json.meta || null)) as Record<string, unknown> | null;
  const orders = Array.isArray(ordersRaw) ? ordersRaw : [];
  const metadata = metadataRaw && typeof metadataRaw === 'object' ? metadataRaw : null;
  return { orders, metadata };
}
