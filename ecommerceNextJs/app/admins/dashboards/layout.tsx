'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  AppBar,
  Avatar,
  Box,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useTheme,
  useMediaQuery,
  Tooltip,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  ManageAccountsTwoTone,
  ShoppingCart as ShoppingCartIcon,
  Storefront as StorefrontIcon,
  Collections as CollectionsIcon,
  Inventory2 as Inventory2Icon,
  ProductionQuantityLimits as ProductionQuantityLimitsIcon,
  SwapHorizOutlined,
  CurrencyExchangeOutlined,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import ProfileDetailDialog from '@/app/components/admins/profiles/profileDetailDialog';

const drawerWidth = 240;

const RootContainer = styled(Box)(() => ({
  display: 'flex',
  minHeight: '100vh',
  width: '100%',
  backgroundColor: '#f3f4f6',
}));

const SidebarPaper = {
  width: drawerWidth,
  boxSizing: 'border-box',
  background: 'white',
  borderRight: '1px solid #E5EAF2',
};

const MainContent = styled('main')(({ theme }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(2),
  },
  overflowY: 'auto',
}));

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/admins/logins');
  };

  const menuItems = [
    { text: 'Overview', icon: <DashboardIcon />, path: '/admins/dashboards/overviews' },
    { text: 'Products', icon: <Inventory2Icon />, path: '/admins/dashboards/products' },
    {
      text: 'Request',
      icon: <ProductionQuantityLimitsIcon />,
      path: '/admins/dashboards/request-as-sellers',
    },
    { text: 'Users', icon: <PeopleIcon />, path: '/admins/dashboards/users' },
    { text: 'Transactions', icon: <SwapHorizOutlined />, path: '/admins/dashboards/transactions' },
    { text: 'Orders', icon: <ShoppingCartIcon />, path: '/admins/dashboards/orders' },
    { text: 'Seller', icon: <StorefrontIcon />, path: '/admins/dashboards/sellers' },
    { text: 'Buyers', icon: <ShoppingCartIcon />, path: '/admins/dashboards/buyers' },
    { text: 'Top Up', icon: <CurrencyExchangeOutlined />, path: '/admins/dashboards/top-ups' },
    { text: 'Roles', icon: <ManageAccountsTwoTone />, path: '/admins/dashboards/roles' },
    { text: 'Banners', icon: <CollectionsIcon />, path: '/admins/dashboards/banners' },
  ];

  const drawer = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', p: 2, gap: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 700,
              fontSize: 16,
              letterSpacing: 1,
            }}
          >
            E
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              letterSpacing: '-0.5px',
              color: '#111827',
              fontSize: '1.1rem',
            }}
          >
            Exculsive
          </Typography>
        </Box>
        {/* Footer with Profile + Logout */}
        <Box sx={{ borderTop: '1px solid #E5EAF2', p: 1.5 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              px: 1,
              py: 1,
              borderRadius: 2,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: '#f3f4f6',
              },
            }}
            onClick={() => setProfileOpen(true)}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: '#4F46E5',
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              A
            </Avatar>
            <Box>
              <Typography variant="body2" fontWeight={600}>
                Admin
              </Typography>
              <Typography variant="caption" color="text.secondary">
                View profile
              </Typography>
            </Box>
          </Box>
        </Box>
        {/* Logo section */}

        <Divider />
        <List>
          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                selected={pathname === item.path}
                onClick={() => router.push(item.path)}
                sx={{
                  borderRadius: 2,
                  mx: 1,
                  my: 0.5,
                  '&.Mui-selected': {
                    background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
                    color: 'white',
                    '& .MuiListItemIcon-root': { color: 'white' },
                  },
                }}
              >
                <ListItemIcon sx={{ color: '#6B7280' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            mt: 1,
            borderRadius: 2,
            mx: 0.5,
            '&:hover .MuiSvgIcon-root': { color: '#b91c1c' },
          }}
        >
          <ListItemIcon>
            <LogoutIcon sx={{ color: '#EF4444' }} />
          </ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <RootContainer>
      <CssBaseline />

      {/* Mobile AppBar */}
      {isMobile && (
        <AppBar
          position="fixed"
          color="inherit"
          elevation={0}
          sx={{
            borderBottom: '1px solid #E5EAF2',
            backgroundColor: '#fff',
          }}
        >
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <IconButton color="inherit" onClick={handleDrawerToggle}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" fontWeight={600}>
              Admin Panel
            </Typography>
            <Tooltip title="View Profile">
              <Avatar
                sx={{
                  bgcolor: '#4F46E5',
                  width: 32,
                  height: 32,
                  cursor: 'pointer',
                }}
                onClick={() => setProfileOpen(true)}
              >
                A
              </Avatar>
            </Tooltip>
          </Toolbar>
        </AppBar>
      )}

      {/* Drawer */}
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        {/* Mobile Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': SidebarPaper,
          }}
        >
          {drawer}
        </Drawer>

        {/* Desktop Drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': SidebarPaper,
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content */}
      <MainContent sx={{ marginTop: isMobile ? '64px' : 0 }}>{children}</MainContent>

      {/* Profile Detail Dialog */}
      <ProfileDetailDialog open={profileOpen} onClose={() => setProfileOpen(false)} />
    </RootContainer>
  );
}
