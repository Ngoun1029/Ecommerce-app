"use client";
import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

export default function ProductDescription({ description }: { description: string }) {
  const [expanded, setExpanded] = React.useState(false);
  const maxLength = 80;
  const isLong = description.length > maxLength;
  const displayText = expanded ? description : description.slice(0, maxLength);
  return (
    <Box sx={{ mb: 1 }}>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{
          display: "block",
          textDecoration: expanded ? "none" : "none",
          cursor: isLong ? "pointer" : "default",
          transition: "text-decoration 0.2s",
        }}
        onClick={() => isLong && setExpanded((v) => !v)}
      >
        {displayText}
        {isLong && !expanded && "... "}
      </Typography>
      {isLong && (
        <Button
          size="small"
          variant="text"
          sx={{ ml: 1, textTransform: "none", fontSize: 13, p: 0, minWidth: 0 }}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "See less" : "See more"}
        </Button>
      )}
    </Box>
  );
}
