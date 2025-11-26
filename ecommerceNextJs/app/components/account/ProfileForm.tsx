'use client';
import React, { useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import FormHelperText from '@mui/material/FormHelperText';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import { User, BuyerProfile } from '@/types/User';

interface Props {
  // Accept either the app-wide `User` shape or the nested `BuyerProfile` returned by some APIs.
  initial?: User | BuyerProfile | null;
  onSubmit?: (payload: Partial<User>) => Promise<boolean> | void;
}

export default function ProfileForm({ initial, onSubmit }: Props) {
  // Support both flat `User` and nested `BuyerProfile` (which contains `user`)
  const getField = (key: string) =>
    (initial && (initial as any)[key]) ?? (initial && (initial as any).user && (initial as any).user[key]);

  const [name, setName] = useState<string>(String(getField('full_name') ?? getField('name') ?? ''));
  const [email, setEmail] = useState<string>(String(getField('email') ?? ''));
  const [phone, setPhone] = useState<string>(String(getField('phone') ?? ''));
  const [gender, setGender] = useState<string | undefined>(() => {
    const g = (getField('gender') as string | undefined) ?? undefined;
    return g ? (g.toLowerCase() as 'male' | 'female' | 'other') : undefined;
  });
  // Support both `dob` and `birth_date` (some APIs use either); prefer normalized dob
  const [birthDate, setBirthDate] = useState<string | undefined>(
    (getField('dob') as string) ?? (getField('birth_date') as string) ?? undefined,
  );
  const [editingDOB, setEditingDOB] = useState(false);
  // Avatar preview (show thumbnail instead of long URL)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    (getField('image') as string | undefined) ?? (getField('avatar_url') as string | undefined) ?? null,
  );
  const [uploading, setUploading] = useState(false);
  // Field validation state
  const [errors, setErrors] = useState<{ name?: string; email?: string; birthDate?: string }>({});
  // Keep local state in sync if `initial` prop changes (e.g., after parent fetch)
  React.useEffect(() => {
    setName(String(getField('full_name') ?? getField('name') ?? ''));
    setEmail(String(getField('email') ?? ''));
    setPhone(String(getField('phone') ?? ''));
    const g = (getField('gender') as string | undefined) ?? undefined;
    setGender(g ? g.toLowerCase() : undefined);
  setBirthDate((getField('dob') as string) ?? (getField('birth_date') as string) ?? undefined);
    setAvatarPreview((getField('image') as string | undefined) ?? (getField('avatar_url') as string | undefined) ?? null);
  }, [initial]);

  // Helper to refresh profile from local API after upload
  async function refreshProfileAvatar() {
    try {
  const { fetchProfile } = await import('@/services/client/accountClient');
  const resp = await fetchProfile();
  // resp may be a full response object; try common shapes
  const dataAny = (resp && typeof resp === 'object' && 'data' in resp ? (resp as any).data : resp) as any;
  // Data may be a User or a BuyerProfile; try common locations
  const user = (dataAny && (dataAny.user ?? dataAny)) as any;
  const url = (user && (user.image || user.avatar_url || null)) ?? null;
      setAvatarPreview(url ?? null);
    } catch (e) {
      // ignore
    }
  }
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    // Client-side validation
    const nextErrors: typeof errors = {};
    if (!name || !name.trim()) nextErrors.name = 'Full name is required';
    if (!email || !email.trim()) nextErrors.email = 'Email is required';
    else {
      // simple email regex
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(email)) nextErrors.email = 'Enter a valid email address';
    }
    // Only require birthDate if it was previously set or the user tries to clear it
    const initialDOB = (getField('dob') as string) ?? (getField('birth_date') as string) ?? '';
    if ((initialDOB || birthDate) && (!birthDate || !birthDate.trim())) {
      nextErrors.birthDate = 'Birth date is required';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setLoading(true);
    try {
      // when updating the current user we send a small `baseUser` marker
      // (use undefined when no initial user is present)
  // id 'me' is used by our internal API to refer to the current user; cast to any so TS doesn't complain
  const baseUser = (initial ? ({ id: 'me', role: 'buyer' as const } as any) : undefined) as Partial<User> | undefined;
      // Use a loose payload shape accepted by various backend endpoints.
      const payload: any = {
        ...baseUser,
        full_name: name,
        email,
        phone,
        gender: gender as any,
        dob: birthDate as any,
        ...(avatarPreview && typeof avatarPreview === 'string' ? { image: avatarPreview } : {}),
      };
      const ok = (await onSubmit?.(payload)) ?? true;
      setMessage(ok ? 'Profile saved.' : 'Failed to save.');
    } finally {
      setLoading(false);
    }
  };

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleFileSelect = async (evt: React.ChangeEvent<HTMLInputElement>) => {
    const file = evt.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file, file.name);
      const { uploadProfileImage } = await import('@/services/client/profileImageClient');
      const result = await uploadProfileImage(formData);
      // If server returns ok, refresh profile to obtain stored avatar URL
      if (result && result.ok !== false) {
        // show local preview immediately
        try {
          const objectUrl = URL.createObjectURL(file);
          setAvatarPreview(objectUrl);
        } catch {}
        // then fetch persisted URL from server
        await refreshProfileAvatar();
      }
    } catch (err) {
      console.error('Avatar upload failed', err);
    } finally {
      setUploading(false);
      // reset input so same file can be selected again if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 640 }}>
      <Stack spacing={2}>
        <TextField
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          fullWidth
          required
          error={!!errors.name}
          helperText={errors.name}
        />
        <TextField
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
          required
          error={!!errors.email}
          helperText={errors.email}
        />
        <TextField
          label="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          fullWidth
        />
        <TextField
          select
          label="Gender"
          value={gender ?? ''}
          onChange={(e) => setGender(e.target.value)}
          fullWidth
        >
          <MenuItem value="male">Male</MenuItem>
          <MenuItem value="female">Female</MenuItem>
          <MenuItem value="other">Other</MenuItem>
        </TextField>
        {/* Avatar only, no full profile image */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            src={avatarPreview ?? undefined}
            alt={name || 'avatar'}
            sx={{ width: 64, height: 64 }}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
            aria-hidden
          />
          <Button
            variant="outlined"
            size="small"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <CircularProgress size={18} /> : 'Change avatar'}
          </Button>
        </Box>
        <Stack direction="row" alignItems="center" spacing={2}>
          <TextField
            label="Birth Date"
            value={birthDate ? new Date(birthDate).toLocaleDateString() : ''}
            fullWidth
            disabled
            error={!!errors.birthDate}
            helperText={errors.birthDate}
          />
          <Button
            variant="outlined"
            size="small"
            onClick={() => setEditingDOB(true)}
          >
            Edit
          </Button>
        </Stack>
        {/* Date picker dialog for editing DOB */}
        {editingDOB && (
          <Box sx={{ position: 'fixed', inset: 0, width: '100%', height: '100%', bgcolor: 'rgba(0,0,0,0.15)', zIndex: 1300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Box sx={{ bgcolor: 'background.paper', p: 3, borderRadius: 2, boxShadow: 4, minWidth: 320 }}>
              <Typography variant="h6" mb={2}>Select Birth Date</Typography>
              <TextField
                type="date"
                value={birthDate ?? ''}
                onChange={(e) => setBirthDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                error={!!errors.birthDate}
                helperText={errors.birthDate}
              />
              <Stack direction="row" spacing={2} mt={3} justifyContent="flex-end">
                <Button variant="outlined" onClick={() => setEditingDOB(false)}>Cancel</Button>
                <Button variant="contained" onClick={() => setEditingDOB(false)}>Save</Button>
              </Stack>
            </Box>
          </Box>
        )}
        {message && (
          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
        )}
        <Button type="submit" variant="contained">
          Save Changes
        </Button>
      </Stack>
    </Box>
  );
}
