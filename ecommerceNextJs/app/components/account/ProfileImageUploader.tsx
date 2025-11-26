"use client";
import React, { useRef, useState, useEffect } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';

export default function ProfileImageUploader({
  currentUrl,
  action,
}: {
  currentUrl?: string;
  action: (formData: FormData) => Promise<void>;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | undefined>(currentUrl);
  const [submitting, setSubmitting] = useState(false);

  const onPick = () => inputRef.current?.click();
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
  };

  // keep preview in sync with currentUrl prop
  useEffect(() => {
    setPreview(currentUrl);
  }, [currentUrl]);

  // cleanup blob URLs when preview changes or on unmount
  useEffect(() => {
    return () => {
      try {
        if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview);
      } catch {}
    };
  }, [preview]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file, file.name);
    setSubmitting(true);
    try {
      await action(fd);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <input ref={inputRef} type="file" name="image" accept="image/*" hidden onChange={onChange} />
      <Stack direction="row" alignItems="center" spacing={2}>
        <Avatar src={preview} sx={{ width: 64, height: 64 }} />
        <Button variant="outlined" onClick={onPick} disabled={submitting}>
          Choose
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={!file || submitting}
          startIcon={submitting ? <CircularProgress color="inherit" size={16} /> : null}
        >
          Upload
        </Button>
      </Stack>
    </form>
  );
}
