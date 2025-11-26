'use client';
import React, { useRef, useState } from 'react';
import { normalizeImageMap } from '@/lib/media';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import UndoIcon from '@mui/icons-material/Undo';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';

type ImageKeys = Record<string, string> | string[];
type ImageMap = Record<string, string>;

import useSellerApi from '@/services/client/useSellerApi';

export default function ImagesEditor({
  id,
  keys,
  urls,
  onUpdated,
}: {
  id: number | string;
  keys?: ImageKeys;
  urls?: ImageMap;
  onUpdated?: (data: unknown) => void;
}) {
  // Normalize incoming image map using shared utility so client and server resolve the same URLs
  const [map, setMap] = useState<ImageMap>(() => {
    if (urls && typeof urls === 'object') return urls;
    if (keys && !Array.isArray(keys) && typeof keys === 'object')
      return normalizeImageMap(keys as Record<string, string>);
    return {};
  });
  const [current, setCurrent] = useState<string[]>(() => {
    if (Array.isArray(keys)) return keys as string[];
    if (keys && typeof keys === 'object') return Object.keys(keys as Record<string, string>);
    return [];
  });
  const [files, setFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [replacements, setReplacements] = useState<Record<string, File>>({});
  const [replacementPreviews, setReplacementPreviews] = useState<Record<string, string>>({});
  const { loading: busy, toast, call, success, closeToast } = useSellerApi();
  const [removed, setRemoved] = useState<string[]>([]);
  const replaceInputsRef = useRef<Record<string, HTMLInputElement | null>>({});

  const save = async () => {
    try {
      const form = new FormData();
      // If there are deletions, send those exact keys in current_image[] (backend deletes by key)
      const deleteKeys = new Set<string>(removed);
      // Replacements: delete the old key and add the new file
      Object.keys(replacements).forEach((k) => deleteKeys.add(k));
      Array.from(deleteKeys).forEach((k) => form.append('current_image[]', k));
      // When adding (new files + replacement files), send all in image[]
      Object.values(replacements).forEach((f) => form.append('image[]', f));
      files.forEach((f) => form.append('image[]', f));
      // Use centralized client helper which tries the same endpoints and normalizes errors
      const { updateProductImagesClient, getSellerProductEditClient } = await import(
        '@/services/client/sellerClient'
      );
      await call(updateProductImagesClient, id, form);
      success('Images updated');
      setFiles([]);
      setFilePreviews([]);
      setRemoved([]);
      setReplacements({});
      setReplacementPreviews({});
      // Refetch latest edit data to sync with backend (new URLs, processed images)
      if (onUpdated) {
        try {
          const refreshedRaw = await call(getSellerProductEditClient, id);
          onUpdated?.(refreshedRaw);
          // Update local map/current if backend returns canonical image map
          let root: Record<string, unknown> | null = null;
          if (refreshedRaw && typeof refreshedRaw === 'object')
            root = refreshedRaw as Record<string, unknown>;
          if (root && typeof root === 'object' && root.image && typeof root.image === 'object') {
            const obj = root.image as Record<string, string>;
            const norm = normalizeImageMap(obj);
            setMap(norm);
            setCurrent(Object.keys(obj));
          }
        } catch {
          /* ignore refresh errors */
        }
      }
    } catch (e) {
      // Errors are handled by useSellerApi.call which sets the toast.
      // Log here for debugging; avoid referencing setToast which no longer exists.
      // Keeping the UI stable by not throwing further.
       
      console.error('Failed to update images', e);
    }
  };

  const handleFileSelect = (list: FileList | null) => {
    const selected = Array.from(list || []);
    setFiles(selected);
    // Previews for new files
    const previews = selected.map((f) => URL.createObjectURL(f));
    setFilePreviews(previews);
  };

  const handleReplaceSelect = (key: string, list: FileList | null) => {
    const file = list && list[0];
    if (!file) return;
    setReplacements((prev) => ({ ...prev, [key]: file }));
    setReplacementPreviews((prev) => ({ ...prev, [key]: URL.createObjectURL(file) }));
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Snackbar
        open={toast.open}
        autoHideDuration={2000}
        onClose={() => closeToast()}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={() => closeToast()} severity={toast.severity || 'success'} variant="filled">
          {toast.message}
        </Alert>
      </Snackbar>
      <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
        Images
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
        {current.map((key, idx) => (
          <Box
            key={idx}
            sx={{
              display: 'grid',
              gridTemplateColumns: 'auto auto',
              alignItems: 'center',
              gap: 1,
              border: '1px solid #eee',
              borderRadius: 1,
              p: 0.75,
            }}
          >
            <Box sx={{ position: 'relative', width: 56, height: 56 }}>
              {/* Current image */}
              {map[key] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={map[key]}
                  alt={key}
                  style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 6 }}
                />
              ) : null}
              {/* Removed overlay */}
              {removed.includes(key) && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(239,68,68,0.25)',
                    borderRadius: 6,
                    backdropFilter: 'grayscale(0.6)',
                  }}
                />
              )}
              {/* Replacement preview overlay */}
              {replacementPreviews[key] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={replacementPreviews[key]}
                  alt={`${key}-new`}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: 56,
                    height: 56,
                    objectFit: 'cover',
                    borderRadius: 6,
                    outline: '2px solid #1976d2',
                  }}
                />
              )}
              {/* Remove/Undo button (no key text shown) */}
              <Tooltip title={removed.includes(key) ? 'Undo remove' : 'Remove image'}>
                <IconButton
                  size="small"
                  onClick={() => {
                    setRemoved((r) =>
                      r.includes(key) ? r.filter((k) => k !== key) : [...r, key],
                    );
                    // If marking removed, clear pending replacement
                    setReplacements((prev) => {
                      if (!removed.includes(key)) {
                        const { [key]: __removed, ...rest } = prev;
                        void __removed;
                        return rest;
                      }
                      return prev;
                    });
                    setReplacementPreviews((prev) => {
                      if (!removed.includes(key)) {
                        const { [key]: __removed2, ...rest } = prev;
                        void __removed2;
                        return rest;
                      }
                      return prev;
                    });
                  }}
                  sx={{
                    position: 'absolute',
                    top: 2,
                    right: 2,
                    bgcolor: 'rgba(255,255,255,0.85)',
                    border: '1px solid rgba(0,0,0,0.1)',
                    p: 0.25,
                    '&:hover': { bgcolor: 'rgba(255,255,255,1)' },
                  }}
                  aria-label={removed.includes(key) ? 'undo remove image' : 'remove image'}
                >
                  {removed.includes(key) ? (
                    <UndoIcon fontSize="inherit" />
                  ) : (
                    <CloseIcon fontSize="inherit" />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                size="small"
                variant="outlined"
                onClick={() => replaceInputsRef.current[key]?.click()}
                disabled={removed.includes(key)}
              >
                Replace
              </Button>
              <input
                ref={(el) => {
                  replaceInputsRef.current[key] = el;
                }}
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => handleReplaceSelect(key, e.target.files)}
              />
            </Stack>
          </Box>
        ))}
      </Stack>
      <Stack direction="row" spacing={1} alignItems="center">
        <Button variant="outlined" component="label">
          Add Images
          <input
            type="file"
            hidden
            multiple
            accept="image/*"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
        </Button>
        {/* Previews of new files */}
        <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', maxWidth: '100%' }}>
          {filePreviews.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={src}
              alt={`new-${i}`}
              style={{
                width: 48,
                height: 48,
                objectFit: 'cover',
                borderRadius: 6,
                border: '1px solid #eee',
              }}
            />
          ))}
        </Stack>
        <Button onClick={save} variant="contained" disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </Button>
        <Button
          onClick={() => {
            setFiles([]);
            setFilePreviews([]);
            setRemoved([]);
            setReplacements({});
            setReplacementPreviews({});
          }}
          disabled={busy}
        >
          Reset
        </Button>
      </Stack>
    </Paper>
  );
}
