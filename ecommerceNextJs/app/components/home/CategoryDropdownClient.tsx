"use client";
import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { Category } from "@/types/Category";

interface Props {
  categories: Category[];
}

export default function CategoryDropdownClient({ categories }: Props) {
  const router = useRouter();
  const sp = useSearchParams();
  const current = sp.get("category_id") || "";

  const handleChange = (e: React.ChangeEvent<{ value: unknown }>) => {
    const value = String(e.target.value || "");
    const params = new URLSearchParams(sp.toString());
    if (value) {
      params.set("category_id", value);
    } else {
      params.delete("category_id");
    }
    router.push(`/products?${params.toString()}`);
  };

  return (
    <Box>
      <FormControl fullWidth size="small">
        <InputLabel id="category-select-label">Category</InputLabel>
        <Select
          labelId="category-select-label"
          id="category-select"
          label="Category"
          value={current}
          onChange={handleChange as any}
        >
          <MenuItem value="">All Categories</MenuItem>
          {categories.map((c) => (
            <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}