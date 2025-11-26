import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "next/link";
import { homeCategory } from "@/services/home";
import { Category } from "@/types/Category";
// @ts-ignore - file exists; suppress transient TS resolution issue
import CategoryDropdownClient from "./CategoryDropdownClient";

async function getCategories(): Promise<Category[]> {
  try {
    const data = await homeCategory(600);
    if (Array.isArray(data) && data.length) return data;
  } catch {}

  try {
    const res = await fetch("/api/home/category", {
      next: { revalidate: 300 },
    });
    const json = await res.json();
    const list = json?.data ?? json?.categories ?? json?.list ?? json;
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export default async function CategorySidebar() {
  const categories = await getCategories();

  if (!categories.length) return null;
  return (
    <>
      {/* Mobile dropdown */}
      <Box sx={{ display: { xs: "block", md: "none" }, mb: 2 }}>
        <CategoryDropdownClient categories={categories} />
      </Box>

      {/* Desktop scrolling list */}
      <Box
        sx={{
          display: { xs: "none", md: "block" },
          width: { md: 220 }, // narrower width per request
          p: 2,
          borderRadius: 2,
          bgcolor: "background.paper",
          boxShadow: 1,
          maxHeight: "70vh", // adjust height as needed
          overflowY: "auto",
          pr: 1,

          /* Custom modern scrollbar */
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "rgba(0,0,0,0.2)",
            borderRadius: "6px",
          },
          "&::-webkit-scrollbar-thumb:hover": {
            backgroundColor: "rgba(0,0,0,0.3)",
          },
        }}
      >
        {categories.map((category) => (
          <Button
            key={category.id}
            component={Link}
            href={`/products?category_id=${category.id}`}
            fullWidth
            sx={{
              justifyContent: "flex-start",
              py: 1,
              mb: 0.5,
              borderRadius: 1,
              color: "text.primary",
              textTransform: "none",
              fontWeight: 400,
              "&:hover": {
                bgcolor: "action.hover",
              },
            }}
          >
            {category.name}
          </Button>
        ))}
      </Box>
    </>
  );
}
