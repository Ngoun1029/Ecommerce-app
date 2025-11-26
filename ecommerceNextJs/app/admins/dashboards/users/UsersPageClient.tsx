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
import { UsersResponse, User } from '@/types/admins/Users';
import UserDetailDialog from '@/app/components/admins/users/UserDetailDialog';
import UserBanDialog from '@/app/components/admins/users/UserBanDialog';
import { Block, FilterAlt, Search, Visibility } from '@mui/icons-material';

type UsersPageProps = {
  data: UsersResponse;
};

export default function UsersPageClient({ data }: UsersPageProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const handleView = (id: number) => {
    const user = data.data.find((r) => r.id === id);
    if (user) {
      setSelectedUser(user);
      setOpenDialog(true);
    }
  };

  const handleBan = (id: number) => {
    const user = data.data.find((r) => r.id === id);
    if (user) {
      setSelectedUser(user);
      setBanDialogOpen(true);
    }
  };

  const handleDialogClose = () => {
    setBanDialogOpen(false);
    setSelectedUser(null);
  };
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const filteredData = useMemo(() => {
    return data.data.filter((user: User) => {
      const matchsSearch =
        user?.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.role.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || user.status.toLowerCase() === statusFilter;
      return matchsSearch && matchStatus;
    });
  }, [data.data, searchQuery, statusFilter]);
  const columns: GridColDef[] = useMemo(
    () => [
      { field: 'id', headerName: 'ID', flex: 0.5, headerAlign: 'center', align: 'center' },
      {
        field: 'full_name',
        headerName: 'Name',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.full_name || '--'}
          </Typography>
        ),
      },
      {
        field: 'gender',
        headerName: 'Sex',
        flex: 1,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.gender || '--'}
          </Typography>
        ),
      },
      {
        field: 'email',
        headerName: 'Email',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.email || '--'}
          </Typography>
        ),
      },
      {
        field: 'role',
        headerName: 'Role',
        flex: 1,
        renderCell: (params) => (
          <Chip
            label={params.row.role?.name?.toUpperCase()}
            sx={{
              background:
                params.row.role?.name === 'admin'
                  ? 'linear-gradient(135deg, #ef4444, #f87171)'
                  : params.row.role?.name === 'seller'
                    ? 'linear-gradient(135deg, #6366f1, #818cf8)'
                    : 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
              color: 'white',
              fontWeight: 600,
              borderRadius: '10px',
              fontSize: '0.75rem',
            }}
            size="small"
          />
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
            <IconButton size="small" color="info" onClick={() => handleBan(params.row.id)}>
              <Block />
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
          Loading users...
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="p-6 bg-gradient-to-br from-gray-50 to-gray-100">
      <Box className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <Typography variant="h5" fontWeight={700} color="text.primary">
          User Management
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
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="inactive">Inactive</MenuItem>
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

      {/* 👇 User Detail Dialog */}
      <UserDetailDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        user={selectedUser}
      />
      <UserBanDialog open={banDialogOpen} onClose={handleDialogClose} user={selectedUser} />
    </Box>
  );
}
