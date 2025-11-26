'use client';

import React, { useState } from 'react';
import AddRoleDialog from '@/components/admins/roles/RoleAddDialog';
import { Button, Box, Typography, Paper } from '@mui/material';

interface RolesLayoutProps {
  children: React.ReactNode;
}

export default function RolesLayout({ children }: RolesLayoutProps) {
  // const [openAddDialog, setOpenAddDialog] = useState(false);

  // const handleSuccess = () => {
  //   setOpenAddDialog(false);
  // };

  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-grow p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow">{children}</div>
        </div>
      </div>
    </div>
    // <Box sx={{ minHeight: '100vh', p: 4, backgroundColor: '#f3f4f6' }}>
    //   <Box
    //     sx={{
    //       mb: 4,
    //       display: 'flex',
    //       justifyContent: 'space-between',
    //       alignItems: 'center',
    //     }}
    //   >
    //     <Typography variant="h4" fontWeight={700} color="text.primary">
    //       Role Management
    //     </Typography>

    //     <Button
    //       variant="contained"
    //       onClick={() => setOpenAddDialog(true)}
    //       sx={{
    //         background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
    //         color: 'white',
    //         textTransform: 'none',
    //         borderRadius: 2,
    //         px: 3,
    //         fontWeight: 600,
    //         '&:hover': {
    //           background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
    //         },
    //       }}
    //     >
    //       +
    //     </Button>
    //   </Box>
    //   {children}
    //   <AddRoleDialog
    //     open={openAddDialog}
    //     onClose={() => setOpenAddDialog(false)}
    //     onSuccess={handleSuccess}
    //   />
    // </Box>
  );
}
