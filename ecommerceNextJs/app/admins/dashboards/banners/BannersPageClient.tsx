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
  Button,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Banner, BannersResponse } from '@/types/admins/Banners';
import BannerDetailDialog from '@/app/components/admins/banners/BannerDetailDialog';
import { Visibility, Edit, Delete, Search, FilterAlt } from '@mui/icons-material';
import BannerEditDialog from '@/app/components/admins/banners/BannerEditDialog';
import BannerDeleteDialog from '@/app/components/admins/banners/BannerDeleteDialog';
import BannerAddDialog from '@/app/components/admins/banners/BannerAddDialog';

type BannersPageProps = {
  data: BannersResponse;
};

export default function BannersClientPage({ data }: BannersPageProps) {
  const [mounted, setMounted] = useState(false);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [openAddDialog, setOpenAddDialog] = useState(false);

  const handleView = (id: number) => {
    const banner = data.data.find((r) => r.id === id);
    if (banner) {
      setSelectedBanner(banner);
      setOpenDetailDialog(true);
    }
  };
  const handleEdit = (id: number) => {
    const banner = data.data.find((r) => r.id === id) || null;
    setSelectedBanner(banner);
    setOpenEditDialog(true);
  };

  const handleDelete = (id: number) => {
    const banner = data.data.find((r) => r.id === id) || null;
    setSelectedBanner(banner);
    setOpenDeleteDialog(true);
  };
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const filteredData = useMemo(() => {
    return data.data.filter((banner: Banner) => {
      const matchesSearch = banner.product_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || banner.status.toLowerCase() === statusFilter;
      return matchesSearch && matchStatus;
    });
  }, [data.data, searchQuery, statusFilter]);

  const columns: GridColDef[] = useMemo(
    () => [
      { field: 'id', headerName: 'ID', flex: 0.5, headerAlign: 'center', align: 'center' },
      {
        field: 'product_name',
        headerName: 'Product Name',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.product_name || '--'}
          </Typography>
        ),
      },
      {
        field: 'status',
        headerName: 'Status',
        flex: 1,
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
        field: 'created_at',
        headerName: 'Created At',
        flex: 1.2,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {new Date(params.row.created_at).toLocaleDateString() || '--'}
          </Typography>
        ),
      },
      {
        field: 'updated_at',
        headerName: 'Updated At',
        flex: 1.2,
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
            <IconButton size="small" color="primary" onClick={() => handleEdit(params.row.id)}>
              <Edit fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => handleDelete(params.row.id)}>
              <Delete fontSize="small" />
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
          Banner Management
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
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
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
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="inactive">Inactive</MenuItem>
        </TextField>

        <Button
          variant="contained"
          onClick={() => setOpenAddDialog(true)}
          sx={{
            background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
            color: 'white',
            textTransform: 'none',
            borderRadius: 2,
            fontWeight: 600,
            '&:hover': {
              background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
            },
          }}
        >
          +
        </Button>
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

      <BannerAddDialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} />

      <BannerDetailDialog
        open={openDetailDialog}
        onClose={() => setOpenDetailDialog(false)}
        banner={selectedBanner}
      />
      <BannerEditDialog
        open={openEditDialog}
        onClose={() => setOpenEditDialog(false)}
        banner={selectedBanner}
      />
      <BannerDeleteDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        banner={selectedBanner}
      />
    </Box>
  );
}
