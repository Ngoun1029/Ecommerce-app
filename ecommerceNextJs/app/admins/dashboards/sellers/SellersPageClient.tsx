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
  Stack,
  InputAdornment,
  MenuItem,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Seller, SellersResponse } from '@/types/admins/Seller';
import SellerDetailDialog from '@/app/components/admins/sellers/SellerDetailDialog';
import { FilterAlt, Search, Visibility } from '@mui/icons-material';

type SellersPageProps = {
  data: SellersResponse;
};

export default function SellerClientPage({ data }: SellersPageProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const handleView = (id: number) => {
    const seller = data.data.find((r) => r.id === id);
    if (seller) {
      setSelectedSeller(seller);
      setOpenDetailDialog(true);
    }
  };
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const filteredData = useMemo(() => {
    return data.data.filter((seller: Seller) => {
      const matchesSearch = seller.user.full_name.toLowerCase().includes(searchQuery.toLowerCase());
      seller.user.email.toLowerCase().includes(searchQuery.toLowerCase());

    
      return matchesSearch;
    });
  }, [data.data, searchQuery]);
  const columns: GridColDef[] = useMemo(
    () => [
      { field: 'id', headerName: 'ID', flex: 0.5, headerAlign: 'center', align: 'center' },
      {
        field: 'full_name',
        headerName: 'Name',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.user.full_name || '--'}
          </Typography>
        ),
      },
      {
        field: 'gender',
        headerName: 'Sex',
        flex: 1,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.user.gender || '--'}
          </Typography>
        ),
      },
      {
        field: 'email',
        headerName: 'Email',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.user.email || '--'}
          </Typography>
        ),
      },
      {
        field: 'rating',
        headerName: 'Rating',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {Number(params.row.rating)}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'Status',
        flex: 1,
        renderCell: (params) => (
          <Chip
            label={params.row.status === 1 ? 'Active' : 'Inactive'}
            color={params.row.status === 1 ? 'success' : 'default'}
            size="small"
            sx={{ borderRadius: '8px', fontWeight: 600 }}
          />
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
          Seller Management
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
      <SellerDetailDialog
        open={openDetailDialog}
        onClose={() => setOpenDetailDialog(false)}
        seller={selectedSeller}
      />
    </Box>
  );
}
