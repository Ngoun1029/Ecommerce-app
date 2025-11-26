import React from 'react';
import Link from 'next/link';

// Replace buyer-specific OrdersTable with seller-specific recent table
import { getSellerDashboard } from '@/services/sellers/Dashboard';
import { getSellerProducts } from '@/services/sellers/Products';
import type { Product } from '@/types/Product';


import {
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';
import InventoryIcon from '@mui/icons-material/Inventory2';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import InsightsIcon from '@mui/icons-material/Insights';

import { normalizeImageMap, normalizeImageUrl } from '@/lib/media';
import DashboardStats from '@/components/seller/DashboardStats';
import SellerProfileCard from '@/components/seller/SellerProfileCard';
// AreaChart no longer used directly; SellerSalesChart wraps it.
import { ProductsTable, SellerSidebar } from '@/components/seller';
import { getOrdersList, getSellerOrderGraph, orderDetail } from '@/services/sellers/Orders';
import SellerSalesChart from '@/components/seller/SellerSalesChart';
import SellerOrderItemsTable from '@/app/components/seller/SellerOrderItemsTable';

// Fetch graph once server-side for client chart component.

export default async function SellerDashboardPage() {
  const dashboard = await getSellerDashboard();
  const { products } = await getSellerProducts(1, 8);
  // Use canonical order-items list function for the table
  const list = await getOrdersList(1, 15);
  const orderItems: Array<Record<string, any>> = Array.isArray(list?.data) ? (list.data as any[]) : [];
  const metadata = (list as any)?.metadata || {};
  const groupedMap = new Map<string | number, { id: number; status: string; created_at: string; order_items: any[]; total_amount: string }>();
  for (const it of orderItems) {
    const order = (it as any).order || {};
    const id = order.id ?? it.order_id ?? it.id;
    if (id == null) continue;
    const key = String(id);
    const existing = groupedMap.get(key);
    const linePrice = Number(it.sub_total ?? it.subtotal ?? it.price ?? 0);
    if (!existing) {
      groupedMap.set(key, {
        id: Number(id),
        status: String(order.status ?? it.status ?? 'pending'),
        created_at: String(order.created_at ?? it.created_at ?? ''),
        order_items: [it],
        total_amount: linePrice.toFixed(2),
      });
    } else {
      existing.order_items.push(it);
      const newTotal = Number(existing.total_amount) + linePrice;
      existing.total_amount = newTotal.toFixed(2);
    }
  }
  const recentOrders = Array.from(groupedMap.values());
  // Fetch sales graph server-side and pass to client component for rendering / toggling.
  const graph = await getSellerOrderGraph();
  const quickActions: { label: string; secondary: string; href: string; icon: React.ReactNode }[] =
    [
      {
        label: 'Add Product',
        secondary: 'Create a new product listing',
        href: '/seller/products/new',
        icon: <AddIcon />,
      },
      {
        label: 'Products',
        secondary: 'Edit or update product details',
        href: '/seller/products',
        icon: <InventoryIcon />,
      },
      {
        label: 'Orders',
        secondary: 'Track and fulfill orders',
        href: '/seller/orders',
        icon: <LocalShippingIcon />,
      },
      {
        label: 'Product testing',
        secondary: 'Edit or update product details',
        href: '/seller/product',
        icon: <InventoryIcon />,
      },
    ];
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        background: 'linear-gradient(120deg, #f8fafc 60%, #a5b4fc 100%)',
        minHeight: '100%',
        borderRadius: 4,
        p: { xs: 1, md: 3 },
      }}
    >
      {/* Profile card with uploader */}
      <SellerProfileCard />
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h4" fontWeight={900} sx={{ color: '#23234a', letterSpacing: 1 }}>
          Dashboard
        </Typography>
      </Box>

      {/* Premium Stat Cards */}
      <Box sx={{ mb: 4 }}>
        <DashboardStats data={dashboard ?? { totals: { products: products?.length || 0, orders: 0, revenue: 0 } }} />
      </Box>

      {/* Sales chart and Best Selling Product */}
      <Box
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 3, mb: 4 }}
      >
        <Card sx={{ p: 2, borderRadius: 4, boxShadow: '0 8px 24px rgba(99,102,241,0.10)' }}>
          {/* SellerSalesChart includes its own header + timeframe toggle */}
          <SellerSalesChart graph={graph} />
        </Card>
        <Card sx={{ p: 2, borderRadius: 4, boxShadow: '0 8px 24px rgba(99,102,241,0.10)' }}>
          <Typography variant="h6" fontWeight={800} sx={{ mb: 1, color: '#23234a' }}>
            Best Selling Product
          </Typography>
          {dashboard?.best_selling_product?.product ? (
            (() => {
              const prodRaw = dashboard?.best_selling_product?.product as any;
              if (!prodRaw || typeof prodRaw !== 'object')
                return <Typography color="text.secondary">No best selling product yet.</Typography>;
              const prod = prodRaw as Record<string, unknown>;
              const imgMap = normalizeImageMap(prod.image as Record<string, string> | undefined);
              const firstImg = Object.values(imgMap)[0];
              const src = normalizeImageUrl(firstImg) || '/image/iphone14.jpg';
              const name = String(prod.name ?? 'Product');
              const salePrice = prod.sale_price ?? undefined;
              const price = prod.price ?? salePrice ?? 0;
              return (
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Box
                    component="img"
                    src={src}
                    alt={name}
                    sx={{
                      width: 96,
                      height: 96,
                      objectFit: 'cover',
                      borderRadius: 2,
                      boxShadow: '0 4px 16px rgba(99,102,241,0.10)',
                    }}
                  />
                  <Box>

                    <Typography variant="subtitle1" noWrap sx={{ color: '#23234a' }}>
                      {name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ${String(price)}
                    </Typography>
                    {salePrice != null && (
                      <Typography
                        variant="caption"
                        color="primary"
                      >{`Sale: $${String(salePrice)}`}</Typography>
                    )}
                  </Box>
                </Box>
              );
            })()
          ) : (
            <Typography color="text.secondary">No best selling product yet.</Typography>
          )}
        </Card>
      </Box>

  {/* Stack: Recent Orders full-width, then Top Products and Quick Actions below */}
  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 3, minWidth: 0 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight={800} sx={{ mb: 1, color: '#23234a' }}>
            Recent Orders
          </Typography>
          {/* Seller-friendly recent orders table with thumbnails and buyer/product */}
          <Box sx={{ maxHeight: { xs: 'none', md: '48vh' }, overflowY: { xs: 'visible', md: 'auto' }, border: 1, borderColor: 'divider', borderRadius: 2, p: 1 }}>
            <SellerOrderItemsTable items={orderItems} />
          </Box>
        </Box>
  <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight={800} sx={{ mb: 1, color: '#23234a' }}>
            Top Products
          </Typography>
          <Box sx={{ mb: 2 }}>
            <Box sx={{ maxHeight: 300, overflowY: 'auto', border: 1, borderColor: 'divider', borderRadius: 2, p: 1, minWidth: 0 }}>
              <ProductsTable products={(Array.isArray(products) ? (products as Product[]) : []).slice(0, 5)} showActions={false} />
            </Box>
          </Box>

          {/* Quick Actions */}
          <Typography variant="h6" fontWeight={800} sx={{ mb: 1, color: '#23234a' }}>
            Quick Actions
          </Typography>
          <Paper
            variant="outlined"
            sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(99,102,241,0.06)' }}
          >
            <List>
              {quickActions.map((action) => (
                <ListItem key={action.label} disablePadding>
                  <ListItemButton
                    component={Link}
                    href={action.href}
                    sx={{
                      py: 1.5,
                      borderRadius: 2,
                      '&:hover': { bgcolor: 'rgba(99,102,241,0.08)' },
                    }}
                  >
                    <ListItemIcon sx={{ color: '#6366f1' }}>{action.icon}</ListItemIcon>
                    <ListItemText primary={action.label} secondary={action.secondary} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
