'use client';
import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
} from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';
import CloseIcon from '@mui/icons-material/Close';
import Link from 'next/link';
import { Category } from '@/types/Category';
import { getHomeCategories } from '@/services/client/homeClient';

export default function MobileCategoryToggle() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cats, setCats] = useState<Category[]>([]);

  useEffect(() => {
    if (!open || cats.length) return;
    setLoading(true);
    getHomeCategories()
      .then((arr) => setCats(arr as Category[]))
      .catch(() => setCats([]))
      .finally(() => setLoading(false));
  }, [open, cats.length]);

  return (
    <>
      {/* Sticky button shown only on mobile */}
      <Box
        sx={{
          position: 'sticky',
          top: 64,
          zIndex: (theme) => theme.zIndex.appBar - 1,
          display: { xs: 'flex', md: 'none' },
          justifyContent: 'flex-start',
          px: 2,
          py: 1,
        }}
      >
        <Button
          variant="outlined"
          size="small"
          startIcon={<CategoryIcon />}
          onClick={() => setOpen(true)}
        >
          Show Categories
        </Button>
      </Box>

      <Drawer
        anchor="left"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{ sx: { width: '85vw', maxWidth: 340 } }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box component="span" sx={{ fontWeight: 700 }}>
            Categories
          </Box>
          <IconButton onClick={() => setOpen(false)} aria-label="Close categories">
            <CloseIcon />
          </IconButton>
        </Toolbar>
        <Box sx={{ px: 1 }}>
          <List>
            {loading ? (
              <ListItemText primary="Loading..." />
            ) : cats.length ? (
              cats.map((c) => (
                <ListItemButton
                  key={c.id}
                  component={Link}
                  href={`/products?category_id=${c.id}`}
                  onClick={() => setOpen(false)}
                >
                  <ListItemText primary={c.name} />
                </ListItemButton>
              ))
            ) : (
              <ListItemText primary="No categories" />
            )}
          </List>
        </Box>
      </Drawer>
    </>
  );
}
