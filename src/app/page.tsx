"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace(localStorage.getItem("token") ? "/dashboard" : "/auth/login");
  }, [router]);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100dvh",
      }}
    >
      <CircularProgress />
    </Box>
  );
}
