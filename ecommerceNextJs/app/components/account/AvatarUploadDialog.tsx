'use client';
import React from 'react';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import CloseIcon from '@mui/icons-material/Close';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import ProfileImageUploader from '@/components/account/ProfileImageUploader';
import { useRouter } from 'next/navigation';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Tooltip from '@mui/material/Tooltip';

export default function AvatarUploadDialog({
  currentUrl,
  onUpload,
  size = 64,
  ariaLabel = 'Change profile picture',
  onOpen,
  badge = false,
}: {
  currentUrl?: string;
  onUpload: (formData: FormData) => Promise<void>;
  size?: number;
  ariaLabel?: string;
  onOpen?: () => void;
  /** Render a more prominent camera badge (useful in Drawers) */
  badge?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const [toast, setToast] = React.useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  const sendAnalytics = (status: 'started' | 'success' | 'failure', errMsg?: string) => {
    try {
      // Google Tag / gtag
      if (typeof (window as any).gtag === 'function') {
        (window as any).gtag('event', 'profile_image_upload', {
          event_category: 'profile',
          event_label: status,
          value: status === 'success' ? 1 : 0,
          error: errMsg ?? undefined,
        });
      }
      // dataLayer push (Google Tag Manager)
      if (Array.isArray((window as any).dataLayer)) {
        (window as any).dataLayer.push({ event: 'profile_image_upload', status, error: errMsg });
      }
    } catch (e) {
      // swallow analytics errors
      console.debug('analytics error', e);
    }
  };

  return (
    <>
      <Box sx={{ position: 'relative', width: size, height: size }}>
        {/* Profile Avatar with image */}
        <Avatar sx={{ width: size, height: size, border: '2px solid', borderColor: 'background.paper', overflow: 'hidden' }}>
          {currentUrl ? (
            <ImageWithFallback
              src={currentUrl}
              alt="Profile"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          ) : (
            (null)
          )}
        </Avatar>
        <Tooltip title={ariaLabel} arrow>
          <IconButton
            aria-label={ariaLabel}
            size="small"
            onClick={() => {
              try {
                onOpen?.();
              } finally {
                setOpen(true);
              }
            }}
            sx={badge ? {
              position: 'absolute',
              right: 0,
              bottom: 0,
              transform: 'translate(25%, 25%)',
              bgcolor: 'primary.main',
              color: '#fff',
              border: '2px solid',
              borderColor: 'background.paper',
              boxShadow: 2,
              zIndex: 3,
              pointerEvents: 'auto',
              width: 32,
              height: 32,
              '& .MuiSvgIcon-root': { fontSize: 16 },
              '&:hover': { bgcolor: 'primary.dark' },
            } : {
              position: 'absolute',
              right: 0,
              bottom: 0,
              transform: 'translate(20%, 20%)',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 2,
              zIndex: 3,
              pointerEvents: 'auto',
              width: 28,
              height: 28,
              '& .MuiSvgIcon-root': { fontSize: 16 },
              '&:hover': { bgcolor: 'grey.50' },
            }}
          >
            <CameraAltOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          Update profile picture
          <IconButton aria-label="Close" edge="end" onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <ProfileImageUploader
            currentUrl={currentUrl}
            action={async (formData: FormData) => {
              sendAnalytics('started');
              try {
                await onUpload(formData);
                sendAnalytics('success');
                setToast({ open: true, message: 'Profile picture updated', severity: 'success' });
                setOpen(false);
                // Ensure server revalidation reflects in the UI
                router.refresh();
              } catch (err: any) {
                sendAnalytics('failure', err?.message ?? String(err ?? 'error'));
                setToast({
                  open: true,
                  message: 'Failed to update profile picture',
                  severity: 'error',
                });
              }
            }}
          />
        </DialogContent>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </>
  );
}
