"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import WorkIcon from "@mui/icons-material/WorkOutline";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    setError("");
    try {
      const email = String(formData.get("email"));
      const password = String(formData.get("password"));
      const result =
        mode === "register"
          ? await authApi.register({
              email,
              password,
              full_name: String(formData.get("full_name")),
            })
          : await authApi.login({ email, password });

      setAuth(result.access_token, result.user);
      router.push("/dashboard");
    } catch {
      setError(
        mode === "login"
          ? "Wrong email or password. Try again."
          : "Couldn't create account. That email may already be registered."
      );
    } finally {
      setLoading(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        background: "linear-gradient(160deg, #eef2ff 0%, #f8fafc 55%, #f8fafc 100%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 420,
          px: { xs: 3, sm: 5 },
          py: 5,
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "0 4px 48px rgba(79,70,229,0.10)",
        }}
      >
        <Stack alignItems="center" spacing={1.5} sx={{ mb: 4, textAlign: "center" }}>
          <Avatar
            sx={{
              bgcolor: "primary.main",
              width: 48,
              height: 48,
              boxShadow: "0 4px 14px rgba(79,70,229,0.35)",
            }}
          >
            <WorkIcon />
          </Avatar>
          <Typography variant="h5" fontWeight={700}>
            Job Tracker
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isLogin ? "Welcome back — sign in to continue" : "Start tracking your job search"}
          </Typography>
        </Stack>

        <Box component="form" action={submit}>
          <Stack spacing={2.5}>
            {!isLogin && (
              <TextField
                name="full_name"
                label="Full name"
                placeholder="Jane Doe"
                required
                fullWidth
              />
            )}

            <TextField
              name="email"
              type="email"
              label="Email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              fullWidth
            />

            <TextField
              name="password"
              type="password"
              label="Password"
              placeholder="••••••••"
              autoComplete={isLogin ? "current-password" : "new-password"}
              inputProps={{ minLength: 6 }}
              required
              fullWidth
            />

            {error && <Alert severity="error">{error}</Alert>}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
            >
              {loading ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
            </Button>
          </Stack>
        </Box>

        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 3.5 }}>
          {isLogin ? "No account? " : "Already have an account? "}
          <Link href={isLogin ? "/auth/register" : "/auth/login"}>
            <Typography component="span" variant="body2" color="primary.main" fontWeight={600}>
              {isLogin ? "Sign up" : "Sign in"}
            </Typography>
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}
