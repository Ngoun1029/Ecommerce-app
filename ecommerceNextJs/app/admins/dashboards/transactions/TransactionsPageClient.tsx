'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Chip,
  Paper,
  Divider,
  IconButton,
  TextField,
  InputAdornment,
  Stack,
  MenuItem,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Transaction, TransactionResponse } from '@/types/admins/Transactions';
import { FilterAlt, Search, Visibility } from '@mui/icons-material';
import TransactionDetailDialog from '@/app/components/admins/transactions/TransactionsDetailDialog';

type TransactionsPageProps = {
  data: TransactionResponse;
};

export default function TransactionsClientPage({ data }: TransactionsPageProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedTransactionId, setSelectedTransactionId] = useState<number | null>(null);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>(
    'all',
  );
  const [typeFilter, setTypeFilter] = useState<'all' | 'credit' | 'debit'>('all');
  const handleView = (id: number) => {
    setSelectedTransactionId(id);
    setOpenDetailDialog(true);
  };
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const filteredData = useMemo(() => {
    return data.data.filter((transaction: Transaction) => {
      const matchesSearch =
        transaction.buyer.user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.seller.user.full_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatusFilter =
        statusFilter === 'all' || transaction.status.toLowerCase() === statusFilter;
      const matchesTypeFilter =
        typeFilter === 'all' || transaction.type.toLowerCase() === typeFilter;
      return matchesSearch && matchesStatusFilter && matchesTypeFilter;
    });
  }, [data.data, searchQuery, statusFilter, typeFilter]);

  const columns: GridColDef[] = useMemo(
    () => [
      { field: 'id', headerName: 'ID', flex: 0.5, headerAlign: 'center', align: 'center' },
      {
        field: 'buyer',
        headerName: 'Buyer',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.buyer.user.full_name || '--'}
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
        field: 'amount',
        headerName: 'Amount',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.amount || '--'}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'Status',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.status || '--'}
          </Typography>
        ),
      },
      {
        field: 'type',
        headerName: 'Type',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.type || '--'}
          </Typography>
        ),
      },
      {
        field: 'created_at',
        headerName: 'Created At',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {new Date(params.row.created_at).toLocaleDateString() || '--'}
          </Typography>
        ),
      },
      {
        field: 'updated_at',
        headerName: 'Updated At',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {new Date(params.row.updated_at).toLocaleDateString() || '--'}
          </Typography>
        ),
      },
      {
        field: 'actions',
        headerName: 'Actions',
        flex: 0.8,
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
          </Box>
        ),
      },
    ],
    [],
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
          Transaction Management
        </Typography>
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
            value={typeFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'pending' | 'completed' | 'failed')
            }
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
            <MenuItem value="all">All Type</MenuItem>
            <MenuItem value="credit">Credit</MenuItem>
            <MenuItem value="debit">Debit</MenuItem>

          </TextField>
          <TextField
            select
            size="small"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'pending' | 'completed' | 'failed')
            }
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
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="failed">Failed</MenuItem>
          </TextField>
        </Stack>
      </Box>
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
                background: 'linear-gradient(90deg, #f9fafb, #f3f4f6)',
                fontWeight: 700,
                color: '#374151',
                borderBottom: '1px solid #e5e7eb',
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: '#f9fafb',
                transition: 'background-color 0.2s ease',
              },
            }}
          />
        </Box>
      </Paper>
      <TransactionDetailDialog
        open={openDetailDialog}
        onClose={() => setOpenDetailDialog(false)}
        transactionId={selectedTransactionId}
      />
    </Box>
  );
}
