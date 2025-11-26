// Upload seller profile image via internal API

export async function uploadSellerProfileImage(form: FormData, signal?: AbortSignal): Promise<{
  ok?: boolean;
  image?: string | null;
  [k: string]: unknown;
}> {
  const res = await fetch('/api/seller/profile-image', {
    method: 'POST',
    body: form,
    credentials: 'same-origin',
    signal,
  });
  try {
    const json = await res.json();
    if (!res.ok) {
      const msg = (json && (json.message || json.error)) || 'Upload failed';
      throw new Error(String(msg));
    }
    return json as any;
  } catch (e) {
    if (e instanceof Error) throw e;
    throw new Error('Upload failed');
  }
}
