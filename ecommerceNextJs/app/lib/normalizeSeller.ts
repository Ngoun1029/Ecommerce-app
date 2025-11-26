import { SellerProfile, UserWithExtras } from '@/types/User';

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object';

export function normalizeSeller(input: unknown): Partial<SellerProfile> | null {
  if (!input) return null;
  if (!isRecord(input)) return null;

  const root = input as Record<string, unknown>;

  // If the payload is wrapped in { data: { ... } }
  const payload =
    'data' in root && isRecord(root.data) ? (root.data as Record<string, unknown>) : root;

  const idRaw =
    'id' in payload && payload.id != null
      ? payload.id
      : isRecord(payload.user) && 'id' in (payload.user as Record<string, unknown>)
        ? (payload.user as Record<string, unknown>).id
        : (payload.user_id ?? payload.seller_id);
  if (idRaw == null) return null;
  const id: number | string =
    typeof idRaw === 'number' || typeof idRaw === 'string'
      ? (idRaw as number | string)
      : String(idRaw);

  // Build a minimal User object from commonly returned fields
  const userRaw = isRecord(payload.user) ? (payload.user as Record<string, unknown>) : payload;

  const user: UserWithExtras = {
    id: (userRaw && 'id' in (userRaw as Record<string, unknown>)
      ? (userRaw as Record<string, unknown>).id
      : id) as number | string,
    full_name:
      (userRaw && 'full_name' in (userRaw as Record<string, unknown>)
        ? ((userRaw as Record<string, unknown>).full_name as string)
        : undefined) ??
      (userRaw && 'name' in (userRaw as Record<string, unknown>)
        ? ((userRaw as Record<string, unknown>).name as string)
        : undefined) ??
      ('shop_name' in payload ? (payload.shop_name as string) : undefined) ??
      ('shop_slug' in payload ? (payload.shop_slug as string) : undefined),
    image:
      (userRaw && 'image' in (userRaw as Record<string, unknown>)
        ? ((userRaw as Record<string, unknown>).image as string)
        : undefined) ??
      (userRaw && 'avatar_url' in (userRaw as Record<string, unknown>)
        ? ((userRaw as Record<string, unknown>).avatar_url as string)
        : undefined) ??
      ('logo_url' in payload ? (payload.logo_url as string) : undefined),
    phone:
      (userRaw && 'phone' in (userRaw as Record<string, unknown>)
        ? ((userRaw as Record<string, unknown>).phone as string)
        : undefined) ?? undefined,
    email:
      (userRaw && 'email' in (userRaw as Record<string, unknown>)
        ? ((userRaw as Record<string, unknown>).email as string)
        : undefined) ?? undefined,
  };

  const shop_name = (payload.shop_name as string) ?? user.full_name ?? `Seller ${id}`;

  const out: Partial<SellerProfile> = {
    id: id as number | string,
    user,
    shop_name,
    shop_slug: payload.shop_slug as string | undefined,
    logo_url: (payload.logo_url as string) ?? (user.image as string) ?? undefined,
    banner_url: payload.banner_url as string | undefined,
    description: payload.description as string | undefined,
    rating:
      typeof payload.rating === 'number'
        ? (payload.rating as number)
        : typeof payload.stats === 'object' && payload.stats !== null
          ? Number((payload.stats as Record<string, unknown>)['rating']) || undefined
          : undefined,
    balance: typeof payload.balance === 'number' ? (payload.balance as number) : undefined,
    status: payload.status as string | number | undefined,
  };

  return out;
}

export default normalizeSeller;
