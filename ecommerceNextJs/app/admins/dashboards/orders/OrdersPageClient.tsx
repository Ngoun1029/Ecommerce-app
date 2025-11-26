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
import { orders, OrdersResponse } from '@/types/admins/Orders';
import { Edit, FilterAlt, Search, SwapHorizOutlined, Visibility } from '@mui/icons-material';
import OrderUpdateStatusDialog from '@/app/components/admins/Orders/OrderUpdateStatusDialog';
import OrderDetailDialog from '@/app/components/admins/Orders/OrderDetailDialog';
import TransactionDialog from '@/app/components/admins/transactions/TransactionApprovalDialog';

type OrdersPageProps = {
  data: OrdersResponse;
};

export default function OrderClientPage({ data }: OrdersPageProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedOrderId, setSelectOrderId] = useState<number | null>(null);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [openOrderUpdateDialog, setOpenOrderUpdateDialog] = useState(false);
  const [openOrderTransferDialog, setOpenOrderTransferDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<
    'all' | 'cod' | 'card' | 'paypal' | 'wallet' | 'bank_transfer'
  >('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'canceled'
  >('all');
  const imageUrl = process.env.NEXT_PUBLIC_IMAGE_URL;

  const handleView = (id: number) => {
    setSelectOrderId(id);
    setOpenDetailDialog(true);
  };

  const handleOpenOrderUpdateStatus = (id: number) => {
    setSelectOrderId(id);
    setOpenOrderUpdateDialog(true);
  };

  const handleOpenTransferOrder = (id: number) => {
    setSelectOrderId(id);
    setOpenOrderTransferDialog(true);
  };
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const filteredData = useMemo(() => {
    return data.data.filter((order: orders) => {
      const matchsSearch = order.buyer?.user?.full_name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || order.status.toLowerCase() === statusFilter;
      return matchsSearch && matchStatus;
    });
  }, [data.data, searchQuery, statusFilter]);

  const columns: GridColDef[] = useMemo(
    () => [
      { field: 'id', headerName: 'ID', flex: 0.5, headerAlign: 'center', align: 'center' },
      {
        field: 'Name',
        headerName: 'Name',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.buyer.user.full_name || '--'}
          </Typography>
        ),
      },
      {
        field: 'email',
        headerName: 'Email',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.buyer.user.email || '--'}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'Order Status',
        flex: 1.5,
        renderCell: (params) => {
          let color: 'default' | 'primary' | 'success' | 'error' | 'warning' | 'info' = 'default';
          const label = params.row.status || '--';

          switch (params.row.status) {
            case 'pending':
              color = 'warning';
              break;
            case 'processing':
              color = 'info';
              break;
            case 'shipped':
              color = 'primary';
              break;
            case 'delivered':
              color = 'success';
              break;
            case 'canceled':
              color = 'error';
              break;
            default:
              color = 'default';
          }
          return (
            <Chip
              label={label.charAt(0).toUpperCase() + label.slice(1)}
              color={color}
              size="small"
              sx={{ borderRadius: '8px', fontWeight: 600 }}
            />
          );
        },
      },
      {
        field: 'total_amount',
        headerName: 'Total Amount',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.total_amount || '--'}
          </Typography>
        ),
      },
      {
        field: 'payment_status',
        headerName: 'Payment Status',
        flex: 1.5,
        renderCell: (params) => {
          let color: 'default' | 'primary' | 'success' | 'error' | 'warning' | 'info' = 'default';
          const label = params.row.payment_status || '--';

          switch (params.row.payment_status) {
            case 'unpaid':
              color = 'warning';
              break;
            case 'paid':
              color = 'success';
              break;
            case 'refunded':
              color = 'info';
              break;
            case 'failed':
              color = 'error';
              break;
            default:
              color = 'default';
          }

          return (
            <Chip
              label={label.charAt(0).toUpperCase() + label.slice(1)}
              color={color}
              size="small"
              sx={{ borderRadius: '8px', fontWeight: 600 }}
            />
          );
        },
      },
      {
        field: 'payment_method',
        headerName: 'Payment Method',
        flex: 1.5,
        renderCell: (params) => {
          let color: 'default' | 'primary' | 'success' | 'error' | 'warning' | 'info' = 'default';
          const label = params.row.payment_method || '--';

          switch (params.row.payment_method) {
            case 'card':
              color = 'primary';
              break;
            case 'cod':
              color = 'warning';
              break;
            case 'paypal':
              color = 'info';
              break;
            case 'bank_transfer':
              color = 'success';
              break;
            default:
              color = 'default';
          }

          return (
            <Chip
              label={label.toUpperCase()}
              color={color}
              size="small"
              sx={{ borderRadius: '8px', fontWeight: 600 }}
            />
          );
        },
      },

      {
        field: 'created_at',
        headerName: 'Order Date',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {new Date(params.row.created_at).toLocaleDateString() || '--'}
          </Typography>
        ),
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
              color="info"
              onClick={() => handleOpenOrderUpdateStatus(params.row.id)}
            >
              <Edit fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              color="info"
              onClick={() => handleOpenTransferOrder(params.row.id)}
            >
              <SwapHorizOutlined fontSize="small" />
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
    <Box className="p-6 bg-gradient-to-br from-gray-50 to-gray-100">
      <Box className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Order Management
        </Typography>
      </Box>
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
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
        {/* 🔍 Search Field */}
        <TextField
          size="small"
          placeholder="Search orders..."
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

        {/* 📦 Status Filter */}
        <TextField
          select
          size="small"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(
              e.target.value as
                | 'all'
                | 'pending'
                | 'processing'
                | 'shipped'
                | 'delivered'
                | 'canceled',
            )
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FilterAlt color="action" fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{
            minWidth: 180,
            backgroundColor: '#f9fafb',
            borderRadius: 2,
            '& fieldset': { borderColor: '#e5e7eb' },
            '&:hover fieldset': { borderColor: '#3b82f6' },
            '&.Mui-focused fieldset': { borderColor: '#2563eb' },
            transition: 'all 0.2s ease-in-out',
          }}
        >
          <MenuItem value="all">All Status</MenuItem>
          <MenuItem value="pending">Pending</MenuItem>
          <MenuItem value="processing">Processing</MenuItem>
          <MenuItem value="shipped">Shipped</MenuItem>
          <MenuItem value="delivered">Delivered</MenuItem>
          <MenuItem value="canceled">Canceled</MenuItem>
        </TextField>

        {/* 💳 Payment Filter */}
        <TextField
          select
          size="small"
          value={paymentMethodFilter}
          onChange={(e) =>
            setPaymentMethodFilter(
              e.target.value as 'all' | 'card' | 'paypal' | 'bank_transfer' | 'cod' | 'wallet',
            )
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <FilterAlt color="action" fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{
            minWidth: 200,
            backgroundColor: '#f9fafb',
            borderRadius: 2,
            '& fieldset': { borderColor: '#e5e7eb' },
            '&:hover fieldset': { borderColor: '#3b82f6' },
            '&.Mui-focused fieldset': { borderColor: '#2563eb' },
            transition: 'all 0.2s ease-in-out',
          }}
        >
          <MenuItem value="all">All Payments</MenuItem>
          <MenuItem value="card">Card</MenuItem>
          <MenuItem value="paypal">PayPal</MenuItem>
          <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
          <MenuItem value="cod">Cash on Delivery</MenuItem>
          <MenuItem value="wallet">App Currency</MenuItem>
        </TextField>
      </Stack>

      <Paper
        elevation={1}
        sx={{
          borderRadius: 3,
          backgroundColor: '#fff',
          border: '1px solid #e5e7eb',
          overflow: 'hidden',
          transition: 'all 0.25s ease-in-out',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          },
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
                backgroundColor: '#f9fafb',
                fontWeight: 600,
                fontSize: '0.9rem',
                color: '#374151',
                borderBottom: '1px solid #e5e7eb',
              },
              '& .MuiDataGrid-cell': {
                fontSize: '0.85rem',
                color: '#4b5563',
                borderBottom: '1px solid #f3f4f6',
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: '#f9fafb',
                transition: 'background-color 0.2s ease',
              },
              '& .MuiDataGrid-footerContainer': {
                borderTop: '1px solid #e5e7eb',
                backgroundColor: '#fafafa',
              },
              '& .MuiTablePagination-root': {
                color: '#6b7280',
              },
            }}
          />
        </Box>
      </Paper>

      {selectedOrderId !== null && (
        <OrderUpdateStatusDialog
          open={openOrderUpdateDialog}
          onClose={() => setOpenOrderUpdateDialog(false)}
          orderId={selectedOrderId}
        />
      )}

      {selectedOrderId !== null && (
        <OrderDetailDialog
          open={openDetailDialog}
          onClose={() => setOpenDetailDialog(false)}
          orderId={selectedOrderId}
        />
      )}
      <TransactionDialog
        open={openOrderTransferDialog}
        id={selectedOrderId}
        onClose={() => setOpenOrderTransferDialog(false)}
        // onSuccess={() => refreshTable()}
      />
    </Box>
  );
}
