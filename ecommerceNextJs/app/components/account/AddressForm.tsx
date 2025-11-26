"use client";
import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useRouter } from "next/navigation";

type FormValues = {
  id?: number | string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  stats: string; // backend expects `stats`
  country_code: string;
  postal_code: string;
};

interface Props {
  // Accept any initial shape; we'll map it to FormValues
  initial?: any;
  onSubmit?: (payload: any) => Promise<boolean> | void;
}

function toFormValues(initial?: any): FormValues {
  const raw = initial?.raw || {};
  return {
    id: initial?.id,
    address_line_1: initial?.address_line_1 ?? initial?.line1 ?? raw.address_line_1 ?? "",
    address_line_2: initial?.address_line_2 ?? initial?.line2 ?? raw.address_line_2 ?? "",
    city: initial?.city ?? raw.city ?? "",
    stats: initial?.stats ?? initial?.state ?? raw.stats ?? raw.state ?? "",
    country_code: initial?.country_code ?? raw.country_code ?? initial?.country ?? "",
    postal_code: initial?.postal_code ?? raw.postal_code ?? "",
  };
}

export default function AddressForm({ initial, onSubmit }: Props) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(toFormValues(initial));
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ open: boolean; kind: "success" | "error"; msg: string }>(
    { open: false, kind: "success", msg: "" }
  );

  useEffect(() => {
    setValues(toFormValues(initial));
  }, [
    initial?.id,
    initial?.address_line_1,
    initial?.address_line_2,
    initial?.city,
    initial?.state,
    initial?.stats,
    initial?.postal_code,
    initial?.country,
    initial?.country_code,
  ]);

  const update = (k: keyof FormValues) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const payload = {
        id: values.id,
        // backend keys
        address_line_1: values.address_line_1,
        address_line_2: values.address_line_2,
        city: values.city,
        stats: values.stats,
        country_code: values.country_code,
        postal_code: values.postal_code,
        // mirrored UI keys for service mapping
        line1: values.address_line_1,
        line2: values.address_line_2,
        state: values.stats,
        country: values.country_code,
      };
      const ok = await onSubmit?.(payload);
      if (ok === false) throw new Error("Save failed");
      setToast({ open: true, kind: "success", msg: "Address saved" });
      router.replace("/account/addresses?toast=saved");
    } catch (err) {
      setToast({
        open: true,
        kind: "error",
        msg: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 640 }}>
      <Stack spacing={2}>
        <TextField
          label="Address Line 1"
          value={values.address_line_1}
          onChange={update("address_line_1")}
          required
        />
        <TextField
          label="Address Line 2"
          value={values.address_line_2}
          onChange={update("address_line_2")}
        />
        <TextField label="City" value={values.city} onChange={update("city")} required />
        <TextField label="State/Stats" value={values.stats} onChange={update("stats")} required />
        <TextField
          label="Country Code"
          value={values.country_code}
          onChange={update("country_code")}
          helperText="Use ISO or your API's expected code"
          required
        />
        <TextField
          label="Postal Code"
          value={values.postal_code}
          onChange={update("postal_code")}
          required
        />
        <Button type="submit" variant="contained" disabled={loading}>
          {loading ? "Saving…" : "Save Address"}
        </Button>
      </Stack>
      <Snackbar
        open={toast.open}
        autoHideDuration={2000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity={toast.kind}
          variant="filled"
          onClose={() => setToast({ ...toast, open: false })}
        >
          {toast.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
