'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  IconButton,
  Stack,
  TextField,
  InputAdornment,
  MenuItem,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Check, Clear, Delete, FilterAlt, Search, Visibility } from '@mui/icons-material';
import { RequestAsSellers, RequestAsSellersResponse } from '@/types/admins/RequestAsSellers';
import RequestAsSellerApprovalDialog from '@/app/components/admins/request-as-sellers/RequestAsSellerApproval';
import RequestAsSellerRejectDialog from '@/app/components/admins/request-as-sellers/RequestAsSellerReject';
import RequestAsSellerDetailDialog from '@/app/components/admins/request-as-sellers/RequestAsSellerDetailDialog';
import RequestAsSellerDeleteDialog from '@/app/components/admins/request-as-sellers/RequestAsSellerRemove';

type RequestAsSellersPageProps = {
  data: RequestAsSellersResponse;
};

export default function RequestAsSellerClientPage({ data }: RequestAsSellersPageProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedBuyer, setSelectedBuyer] = useState<RequestAsSellers | null>(null);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [openApprovalDialog, setOpenApprovalDialog] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [selectedId, setSelectedSellerId] = useState<number | null>(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingStatusFilter, setPendingStatusFilter] = useState<
    'all' | 'rejected' | 'approved' | 'pending'
  >('all');
  const handleApproveClick = (id: number) => {
    setSelectedSellerId(id);
    setOpenApprovalDialog(true);
  };

  const handleRejectClick = (id: number) => {
    setSelectedSellerId(id);
    setOpenRejectDialog(true);
  };
  const handleView = (id: number) => {
    const buyer = data.data.find((r) => r.id === id);
    if (buyer) {
      setSelectedBuyer(buyer);
      setOpenDetailDialog(true);
    }
  };

  const handleDelete = (id: number) => {
    setSelectedSellerId(id);
    setOpenDeleteDialog(true);
  };
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const filteredData = useMemo(() => {
    return data.data.filter((requestAsSeller: RequestAsSellers) => {
      const matchesSearch =
        requestAsSeller.user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        requestAsSeller.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        requestAsSeller.user.phone.match(searchQuery);
      const matchesPendingStatus = pendingStatusFilter === 'all' || requestAsSeller.pending_status.toLowerCase() === pendingStatusFilter;
      return matchesSearch && matchesPendingStatus;
    });
  }, [data.data, searchQuery, pendingStatusFilter]);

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
        field: 'gender',
        headerName: 'Sex',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.user.gender || '--'}
          </Typography>
        ),
      },
      {
        field: 'phone',
        headerName: 'Phone',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.user.phone || '--'}
          </Typography>
        ),
      },
      {
        field: 'dob',
        headerName: 'Date of Birth',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {new Date(params.row.user.dob).toLocaleDateString() || '--'}
          </Typography>
        ),
      },
      {
        field: 'request_date',
        headerName: 'Request Date',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {new Date(params.row.request_date).toLocaleDateString() || '--'}
          </Typography>
        ),
      },
      {
        field: 'pending_status',
        headerName: 'Status',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.pending_status || '--'}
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
              color="success"
              onClick={() => handleApproveClick(params.row.id)}
            >
              <Check fontSize="small" />
            </IconButton>
            <IconButton size="small" color="error" onClick={() => handleRejectClick(params.row.id)}>
              <Clear fontSize="small" />
            </IconButton>
            <IconButton size="small" color="primary" onClick={() => handleDelete(params.row.id)}>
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
          Request As Seller Management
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
        <TextField
          select
          size="small"
          value={pendingStatusFilter}
          onChange={(e) =>
            setPendingStatusFilter(e.target.value as 'all' | 'rejected' | 'approved' | 'pending')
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
          <MenuItem value="rejected">Rejected</MenuItem>
          <MenuItem value="approved">Approve</MenuItem>
          <MenuItem value="pending">Pending</MenuItem>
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
      <RequestAsSellerApprovalDialog
        open={openApprovalDialog}
        id={selectedId}
        onClose={() => setOpenApprovalDialog(false)}
        onSuccess={() => console.log('Approved successfully')}
      />

      <RequestAsSellerRejectDialog
        open={openRejectDialog}
        id={selectedId}
        onClose={() => setOpenRejectDialog(false)}
        onSuccess={() => console.log('Rejected successfully')}
      />
      <RequestAsSellerDetailDialog
        open={openDetailDialog}
        onClose={() => setOpenDetailDialog(false)}
        request={selectedBuyer}
      />
      <RequestAsSellerDeleteDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        requestAsSellers={selectedId}
      />
    </Box>
  );
}
