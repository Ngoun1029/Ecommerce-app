'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  Divider,
  Stack,
  Card,
  CardMedia,
} from '@mui/material';
import { Banner } from '@/types/admins/Banners';

type BannerDetailDialogProps = {
  open: boolean;
  onClose: () => void;
  banner: Banner | null;
};

export default function BannerDetailDialog({ open, onClose, banner }: BannerDetailDialogProps) {
  if (!banner) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
          p: 2,
          backdropFilter: 'blur(12px)',
          background: 'rgba(255,255,255,0.9)',
        },
      }}
    >
      <Card
        elevation={0}
        sx={{
          borderRadius: '16px',
          overflow: 'hidden',
          mb: 2,
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        }}
      >
        <CardMedia
          component="img"
          height="260"
          image={banner.product_image}
          alt={banner.product_name}
          sx={{
            objectFit: 'cover',
          }}
        />
      </Card>

      <DialogTitle
        sx={{
          fontWeight: 700,
          textAlign: 'center',
          color: '#1e293b',
          pb: 1,
        }}
      >
        {banner.product_name}
      </DialogTitle>

      <Divider sx={{ mb: 2 }} />

      <DialogContent>
        <Stack spacing={2}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Status
            </Typography>
            <Typography
              variant="body1"
              fontWeight={600}
              color={banner.status === 'active' ? 'success.main' : 'error.main'}
              sx={{ textTransform: 'capitalize' }}
            >
              {banner.status}
            </Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Created At
            </Typography>
            <Typography variant="body1">{new Date(banner.created_at).toLocaleString()}</Typography>
          </Box>

          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Updated At
            </Typography>
            <Typography variant="body1">{new Date(banner.updated_at).toLocaleString()}</Typography>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            background: 'linear-gradient(135deg, #2563eb, #60a5fa)',
            color: 'white',
            fontWeight: 600,
            textTransform: 'none',
            borderRadius: '10px',
            px: 4,
            '&:hover': {
              background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
            },
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
