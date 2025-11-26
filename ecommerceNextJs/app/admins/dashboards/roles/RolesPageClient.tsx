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
  Button,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { Edit, Delete, Visibility, Search, FilterAlt } from '@mui/icons-material';
import { Role, RolesResponse } from '@/types/admins/Roles';
import EditRoleDialog from '@/app/components/admins/roles/RoleEditDialog';
import RoleDetailDialog from '@/app/components/admins/roles/RoleDetailDialog';
import RoleDeleteDialog from '@/app/components/admins/roles/RoleDeleteDialog';
import AddRoleDialog from '@/app/components/admins/roles/RoleAddDialog';

type RolesPageProps = {
  data: RolesResponse;
};

export default function RoleClientPage({ data }: RolesPageProps) {
  const [mounted, setMounted] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [openAddDialog, setOpenAddDialog] = useState(false);

  const handleSuccess = () => {
    setOpenAddDialog(false);
  };
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const handleEdit = (id: number) => {
    const role = data.data.find((r) => r.id === id);
    if (role) {
      setSelectedRole(role);
      setEditOpen(true);
    }
  };
  const handleView = (id: number) => {
    const role = data.data.find((r) => r.id === id);
    if (role) {
      setSelectedRole(role);
      setDetailOpen(true);
    }
  };

  const handleDelete = (id: number) => {
    const role = data.data.find((r) => r.id === id);
    if (role) {
      setSelectedRole(role);
      setDeleteOpen(true);
    }
  };

  const handleEditSuccess = () => {
    console.log('✅ Role updated successfully!');
    // You can refresh data here if needed
    setEditOpen(false);
  };

  const filteredData = useMemo(() => {
    return data.data.filter((role: Role) => {
      const matchesSearch = role.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [data.data, searchQuery]);

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: 'id',
        headerName: 'ID',
        flex: 0.5,
        headerAlign: 'center',
        align: 'center',
      },
      {
        field: 'name',
        headerName: 'Name',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.name || '--'}
          </Typography>
        ),
      },
      {
        field: 'description',
        headerName: 'Description',
        flex: 1.5,
        renderCell: (params) => (
          <Typography variant="caption" color="text.secondary">
            {params.row.description || '--'}
          </Typography>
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
          Loading roles...
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="p-6 bg-gradient-to-br from-gray-50 to-gray-100">
      <Box className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <Typography variant="h5" fontWeight={700} color="text.primary">
          Role Management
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
        <Button
          variant="contained"
          onClick={() => setOpenAddDialog(true)}
          sx={{
            background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
            color: 'white',
            textTransform: 'none',
            borderRadius: 2,
            px: 3,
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

      <AddRoleDialog
        open={openAddDialog}
        onClose={() => setOpenAddDialog(false)}
        onSuccess={handleSuccess}
      />
      <EditRoleDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSuccess={handleEditSuccess}
        role={selectedRole}
      />
      <RoleDetailDialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        role={selectedRole}
      />
      <RoleDeleteDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        role={selectedRole}
        onDeleted={() => {
          // refresh roles from API or parent component
        }}
      />
    </Box>
  );
}
