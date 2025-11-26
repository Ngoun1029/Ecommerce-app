'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Chip,
  Paper,
  Divider,
  IconButton,
  Stack,
  TextField,
  InputAdornment,
  MenuItem,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { BadgeType, Product, ProductsResponse } from '@/types/admins/Products';
import { FilterAlt, Padding, Visibility } from '@mui/icons-material';
import ProductDetailDialog from '@/app/components/admins/products/ProductDetailDialog';
import { Search } from 'lucide-react';
import ProductBadgeEditDialog from '@/app/components/admins/products/ProductBadgeEditDialog';

type ProductsPageProps = {
  data: ProductsResponse;
};

export default function ProductClientPage({ data }: ProductsPageProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [badgeDialogOpen, setBadgeDialogOpen] = useState(false);
  const [selectedBadgeProduct, setSelectedBadgeProduct] = useState<{
    id: number;
    badge: BadgeType;
  } | null>(null);

  const [products, setProducts] = useState<Product[]>(data.data);
  const imageUrl = process.env.NEXT_PUBLIC_IMAGE_URL;

  const handleEditBadge = (id: number, badge: BadgeType) => {
    setSelectedBadgeProduct({ id, badge });
    setBadgeDialogOpen(true);
  };

  const handleView = (id: number) => {
    setSelectedProductId(id);
    setDetailOpen(true);
  };

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const filteredData = useMemo(() => {
    return products.filter((product: Product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.seller?.user?.full_name?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || product.status.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [products, searchQuery, statusFilter]);

  const handleInstantBadgeUpdate = (newBadge: BadgeType, id: number) => {
    setProducts((prev) => {
      return prev.map((p) => (p.id === id ? { ...p, badge: newBadge } : p))
    });
  };

  const columns: GridColDef[] = useMemo(
    () => [
      { field: 'id', headerName: 'ID', flex: 0.5, headerAlign: 'center', align: 'center' },
      {
        field: 'image',
        headerName: 'Image',
        flex: 1,
        sortable: false,
        filterable: false,
        sx: { display: 'flex', justifyContent: 'center', padding: 1 },
        renderCell: (params) => (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              width: '100%',
            }}
          >
            <img
              src={params.row.image}
              style={{
                width: 50,
                height: 50,
                objectFit: 'cover',
                borderRadius: 8,
              }}
            />
          </Box>
        ),
      },

      {
        field: 'Name',
        headerName: 'Name',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.name || '--'}
          </Typography>
        ),
      },
      {
        field: 'category',
        headerName: 'Category',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.category?.name || '--'}
          </Typography>
        ),
      },
      {
        field: 'seller',
        headerName: 'Seller',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.seller.user.full_name || '--'}
          </Typography>
        ),
      },
      {
        field: 'price',
        headerName: 'Price',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            ${Number(params.row.price || 0).toFixed(2)}
          </Typography>
        ),
      },
      {
        field: 'sale_price',
        headerName: 'Sale Price',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            ${Number(params.row.sale_price).toFixed(2)}
          </Typography>
        ),
      },
      {
        field: 'sale_count',
        headerName: 'Sold',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {Number(params.row.sale_count)}
          </Typography>
        ),
      },
      {
        field: 'review_count',
        headerName: 'Reviews',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {Number(params.row.review_count)}
          </Typography>
        ),
      },
      {
        field: 'stock',
        headerName: 'Stock',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {Number(params.row.stock)}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'Status',
        flex: 1.5,
        renderCell: (params) => (
          <Chip
            label={params.row.status === 'active' ? 'Active' : 'Inactive'}
            color={params.row.status === 'active' ? 'success' : 'default'}
            size="small"
            sx={{ borderRadius: '8px', fontWeight: 600 }}
          />
        ),
      },
      {
        field: 'badge',
        headerName: 'Badge',
        flex: 1.5,
        renderCell: (params) => {
          const badge = params.row.badge;

          const getBadgeColor = (badge: string) => {
            switch (badge) {
              case 'top_sale':
                return 'error';
              case 'best_selling':
                return 'warning';
              case 'new_arrival':
                return 'success';
              default:
                return 'default';
            }
          };

          const getBadgeLabel = (badge: string) => {
            switch (badge) {
              case 'top_sale':
                return 'Top Sale';
              case 'best_selling':
                return 'Best Selling';
              case 'new_arrival':
                return 'New Arrival';
              default:
                return 'None';
            }
          };

          return (
            <Chip
              label={getBadgeLabel(badge)}
              color={getBadgeColor(badge)}
              size="small"
              sx={{
                borderRadius: '8px',
                fontWeight: 600,
                textTransform: 'capitalize',
              }}
            />
          );
        },
      },

      {
        field: 'actions',
        headerName: 'Actions',
        flex: 1.5,
        sortable: false,
        filterable: false,
        headerAlign: 'center',
        align: 'center',
        renderCell: (params) => (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              width: '100%',
              gap: 1,
            }}
          >
            <IconButton size="small" color="info" onClick={() => handleView(params.row.id)}>
              <Visibility fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="primary"
              onClick={() => handleEditBadge(params.row.id, params.row.badge)}
            >
              <Padding fontSize="small" />
            </IconButton>
          </Box>
        ),
      },
    ],
    [imageUrl],
  );

  if (!mounted) {
    return (
      <Box className="flex items-center justify-center min-h-screen bg-gray-50">
        <Typography variant="body1" color="text.secondary">
          Loading sellers...
        </Typography>
      </Box>
    );
  }

  return (
    <Box className=" bg-gradient-to-br from-gray-50 to-gray-100">
      <Box className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Product Management
        </Typography>
      </Box>

      <Stack
        direction="row"
        spacing={2}
        sx={{
          my: 2,
          flexWrap: 'wrap',
          gap: 2,
          backgroundColor: '#ffffff',
          p: 2,
          borderRadius: 2,
          border: '1px solid #e5e7eb',
          boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
        }}
      >
        <TextField
          size="small"
          placeholder="Search products..."
          variant="outlined"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search color="action" fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{
            flex: 1,
            minWidth: 260,
            backgroundColor: '#f9fafb',
            borderRadius: 2,
            '& fieldset': { borderColor: '#e5e7eb' },
            '&:hover fieldset': { borderColor: '#3b82f6' },
            '&.Mui-focused fieldset': { borderColor: '#2563eb' },
            transition: 'all 0.2s ease-in-out',
          }}
        />

        <TextField
          select
          size="small"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FilterAlt color="action" fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{
            minWidth: 150,
            backgroundColor: 'white',
            borderRadius: '10px',
            '& fieldset': { borderColor: '#e2e8f0' },
            '&:hover fieldset': { borderColor: '#2563eb' },
          }}
        >
          <MenuItem value="all">All Status</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="inactive">Inactive</MenuItem>
        </TextField>
      </Stack>

      <Paper
        elevation={3}
        sx={{
          borderRadius: '20px',
          backdropFilter: 'blur(12px)',
          background: 'rgba(255, 255, 255, 0.8)',
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          '&:hover': { boxShadow: '0 8px 24px rgba(0,0,0,0.08)' },
        }}
      >
        <Divider />
        <Box sx={{ height: 650, width: '100%' }}>
          <DataGrid
            rows={filteredData}
            columns={columns}
            getRowId={(row) => row.id}
            pageSizeOptions={[5, 10, 15]}
            initialState={{
              pagination: { paginationModel: { pageSize: 10, page: 0 } },
            }}
            sx={{
              border: 'none',
              '& .MuiDataGrid-columnHeaders': {
                background: 'linear-gradient(90deg, #f8fafc, #f1f5f9)',
                fontWeight: 700,
                color: '#334155',
                borderBottom: '1px solid #e5e7eb',
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: 'rgba(241,245,249,0.6)',
                transition: 'background-color 0.2s ease',
              },
            }}
          />
        </Box>
      </Paper>

      <ProductDetailDialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        productId={selectedProductId}
      />
      {selectedBadgeProduct && (
        <ProductBadgeEditDialog
          open={badgeDialogOpen}
          onClose={() => setBadgeDialogOpen(false)}
          productId={selectedBadgeProduct.id}
          currentBadge={selectedBadgeProduct.badge}
          onInstantUpdate={(newBadge: BadgeType) => handleInstantBadgeUpdate(newBadge, selectedBadgeProduct.id)}
        />
      )}
    </Box>
  );
}
