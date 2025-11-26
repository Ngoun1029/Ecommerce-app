"use client";
// Small helper hook for seller UI to standardize API calls + toast UX
import { useCallback, useMemo, useState } from 'react';

type ToastState = { open: boolean; message: string; severity?: 'success' | 'error' | 'info' | 'warning' };

export default function useSellerApi() {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>({ open: false, message: '' });

  const closeToast = useCallback(() => setToast((t) => ({ ...t, open: false })), []);
  const success = useCallback((message: string) => setToast({ open: true, message, severity: 'success' }), []);
  const error = useCallback((message: string) => setToast({ open: true, message, severity: 'error' }), []);

  const call = useCallback(
    async <T,>(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fn: (...args: any[]) => Promise<T>,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...args: any[]
    ): Promise<T> => {
      setLoading(true);
      try {
        const result = await fn(...args);
        return result as T;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        error(msg || 'Request failed');
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [error],
  );

  return useMemo(() => ({ loading, toast, call, success, error, closeToast }), [loading, toast, call, success, error, closeToast]);
}
