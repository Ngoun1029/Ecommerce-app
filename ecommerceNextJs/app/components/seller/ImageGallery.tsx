'use client';
import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import CircularProgress from '@mui/material/CircularProgress';

export default function ImageGallery({
  images,
  open,
  onClose,
  initialIndex = 0,
}: {
  images: string[];
  open?: boolean;
  onClose?: () => void;
  initialIndex?: number;
}) {
  // defensive helpers
  const len = images?.length ?? 0;
  const initialSelected = Math.max(0, Math.min(len - 1, initialIndex));

  const [selected, setSelected] = useState(() => initialSelected);
  React.useEffect(() => {
    if (open) setSelected(Math.max(0, Math.min(len - 1, initialIndex)));
  }, [open, initialIndex, len]);

  // Internal modal state (must be declared at top-level so hooks run in same order)
  const [internalOpen, setInternalOpen] = useState(false);
  const [internalIndex, setInternalIndex] = useState(0);
  const [loadingImage, setLoadingImage] = useState(false);

  const handlePrevWithLoading = () => {
    if (len <= 1) return;
    setLoadingImage(true);
    setSelected((s) => (s > 0 ? s - 1 : len - 1));
  };
  const handleNextWithLoading = () => {
    if (len <= 1) return;
    setLoadingImage(true);
    setSelected((s) => (s < len - 1 ? s + 1 : 0));
  };

  // If open/onClose provided, render only modal
  if (typeof open === 'boolean' && onClose) {
    return (
      <Modal open={open} onClose={onClose}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 2,
            borderRadius: 2,
            minWidth: 320,
          }}
        >
          <Box
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
          >
            <IconButton onClick={handlePrevWithLoading}>
              <ArrowBackIcon />
            </IconButton>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
            <IconButton onClick={handleNextWithLoading}>
              <ArrowForwardIcon />
            </IconButton>
          </Box>
          <Box sx={{ position: 'relative' }}>
            <ImageWithFallback
              src={images[selected]}
              alt={`Image ${selected + 1}`}
              style={{
                width: 320,
                height: 320,
                objectFit: 'contain',
                borderRadius: 8,
                background: '#fafafa',
              }}
              onLoad={() => setLoadingImage(false)}
              onError={() => setLoadingImage(false)}
            />
            {loadingImage && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'rgba(255,255,255,0.6)',
                }}
              >
                <CircularProgress />
              </Box>
            )}
          </Box>
          <Box sx={{ textAlign: 'center', mt: 1, color: 'text.secondary' }}>
            Image {selected + 1} of {images.length}
          </Box>
        </Box>
      </Modal>
    );
  }

  // Otherwise, render thumbnail grid with internal modal
  const handleOpen = (idx: number) => {
    setInternalIndex(Math.max(0, Math.min(len - 1, idx)));
    setInternalOpen(true);
  };
  const handleInternalClose = () => setInternalOpen(false);

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        {images.map((img, idx) => (
          <Box
            key={idx}
            sx={{
              width: 80,
              height: 80,
              borderRadius: 2,
              overflow: 'hidden',
              cursor: 'pointer',
              boxShadow: 1,
            }}
            onClick={() => handleOpen(idx)}
          >
            <ImageWithFallback
              src={img}
              alt={`Image ${idx + 1}`}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Box>
        ))}
      </Box>
      <Modal open={internalOpen} onClose={handleInternalClose}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 2,
            borderRadius: 2,
            minWidth: 320,
          }}
        >
          <Box
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}
          >
            <IconButton
              onClick={() => {
                if (len <= 1) return;
                setLoadingImage(true);
                setInternalIndex((s) => (s > 0 ? s - 1 : len - 1));
              }}
            >
              <ArrowBackIcon />
            </IconButton>
            <IconButton onClick={handleInternalClose}>
              <CloseIcon />
            </IconButton>
            <IconButton
              onClick={() => {
                if (len <= 1) return;
                setLoadingImage(true);
                setInternalIndex((s) => (s < len - 1 ? s + 1 : 0));
              }}
            >
              <ArrowForwardIcon />
            </IconButton>
          </Box>
          <Box sx={{ position: 'relative' }}>
            <ImageWithFallback
              src={images[internalIndex]}
              alt={`Image ${internalIndex + 1}`}
              style={{
                width: 320,
                height: 320,
                objectFit: 'contain',
                borderRadius: 8,
                background: '#fafafa',
              }}
              onLoad={() => setLoadingImage(false)}
              onError={() => setLoadingImage(false)}
            />
            {loadingImage && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'rgba(255,255,255,0.6)',
                }}
              >
                <CircularProgress />
              </Box>
            )}
          </Box>
          <Box sx={{ textAlign: 'center', mt: 1, color: 'text.secondary' }}>
            Image {internalIndex + 1} of {images.length}
          </Box>
        </Box>
      </Modal>
    </Box>
  );
}
