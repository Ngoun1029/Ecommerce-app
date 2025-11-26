import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import { getProductById } from '@/services/products';
import { normalizeImageUrl } from '@/lib/media';
import { getSellerProfile, getSellerProducts } from '@/services/seller';
import SellerProductsGrid from '@/components/seller/SellerProductsGrid';
import SellerRatingWidget from '@/components/seller/SellerRatingWidget';

export default async function SellerStoreFromProduct({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const product = await getProductById(productId).catch(() => null);

  const rawSeller = product?.seller ?? null;

  const seller = rawSeller
    ? {
        id: (rawSeller as any).id ?? (rawSeller as any).user?.id ?? (rawSeller as any).seller_id,
        user: (rawSeller as any).user ?? null,
        created_at: (rawSeller as any).created_at ?? (rawSeller as any).updated_at ?? null,
        shop_name: (rawSeller as any).shop_name ?? (rawSeller as any).user?.full_name ?? null,
        rating: (rawSeller as any).rating ?? undefined,
        phone: (rawSeller as any).user?.phone ?? undefined,
        email: (rawSeller as any).user?.email ?? undefined,
      }
    : null;

  let sellerProducts: any[] = [];
  let sellerProfile: any = null;

  if (seller?.id) {
    sellerProfile = (await getSellerProfile(seller.id).catch(() => null)) ?? seller;
    const list = await getSellerProducts(seller.id, 1, 12).catch(() => ({ items: [] }));
    sellerProducts = list.items ?? [];
  }

  const displayName = seller?.shop_name ?? seller?.user?.full_name ?? 'Seller';
  const userObj = sellerProfile?.user ?? seller?.user ?? null;
  const avatarSrc = userObj?.image ? normalizeImageUrl(String(userObj.image)) : undefined;

  const initials = String(displayName)
    .split(' ')
    .map((s) => s[0] ?? '')
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  if (!product) return <Typography variant="h6">Seller store not available</Typography>;

  return (
    <Box sx={{ px: { xs: 0, sm: 2, md: 4, lg: 10 } }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 3 }}>
        Store
      </Typography>

      {/* Seller Card */}
      <Card
        sx={{
          borderRadius: 4,
          boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
          p: 1,
        }}
      >
        <CardContent>
          {/* Responsive layout: vertical on xs/sm, horizontal on md+ */}
          <Stack
            direction={{ xs: 'column', sm: 'row', md: 'row' }}
            spacing={3}
            alignItems={{ xs: 'flex-start', sm: 'flex-start', md: 'center' }}
          >
            {/* Avatar */}
            <Avatar
              src={avatarSrc}
              alt={displayName}
              sx={{
                width: 90,
                height: 90,
                borderRadius: 3,
                fontSize: '1.6rem',
                backgroundColor: 'primary.main',
                color: '#fff',
              }}
            >
              {!avatarSrc && initials}
            </Avatar>

            {/* Seller Info */}
            <Box sx={{ flex: 1, width: '100%' }}>
              <Stack
                direction={{ xs: 'column', sm: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'flex-start', md: 'center' }}
                sx={{ width: '100%' }}
                spacing={{ xs: 1, sm: 1, md: 0 }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 0.2 }}>
                    {displayName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Verified Seller
                  </Typography>
                </Box>

                <Chip
                  label={
                    (sellerProfile?.user?.status ?? sellerProfile?.status ?? '').toString() ||
                    'Unknown'
                  }
                  size="small"
                  color="primary"
                  sx={{ fontWeight: 600, borderRadius: 2, mt: { xs: 1, md: 0 } }}
                />
              </Stack>

              {/* Contact + Rating */}
              <Stack
                direction={{ xs: 'column', sm: 'column', md: 'row' }}
                spacing={3}
                sx={{
                  mt: 2,
                  alignItems: { md: 'center' },
                }}
              >
                <Box>
                  {userObj?.phone && (
                    <Typography variant="body2" color="text.secondary">
                      📞 {userObj.phone}
                    </Typography>
                  )}
                  {userObj?.email && (
                    <Typography variant="body2" color="text.secondary">
                      ✉️ {userObj.email}
                    </Typography>
                  )}
                </Box>

                <SellerRatingWidget
                  sellerId={sellerProfile?.id ?? seller?.id}
                  initialAverage={sellerProfile?.rating ?? 0}
                  allowRating={false}
                />
              </Stack>

              <Divider sx={{ my: 2 }} />

              {(sellerProfile?.created_at || userObj?.created_at) && (
                <Typography variant="body2" color="text.secondary">
                  Joined:{' '}
                  {new Date(
                    String(sellerProfile?.created_at ?? userObj?.created_at ?? seller?.created_at),
                  ).toLocaleDateString()}
                </Typography>
              )}
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Seller’s Products */}
      <Box sx={{ mt: 4 }}>
        <SellerProductsGrid
          sellerId={sellerProfile?.id ?? seller?.id}
          initialItems={sellerProducts}
          perPage={12}
          initialMetadata={undefined}
        />
      </Box>
    </Box>
  );
}
