"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import WorkIcon from "@mui/icons-material/WorkOutline";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

// ─── Floating card data ───────────────────────────────────────────────────────
const CARDS = [
  // Microsoft's standard fictional sample companies - this is decoration, and
  // real company names here could be read as real results.
  { company: "Contoso", role: "SWE Intern", score: 88, color: "#2563EB", badge: "Interview" },
  { company: "Fabrikam", role: "Backend Eng", score: 76, color: "#7C3AED", badge: "Applied" },
  { company: "Northwind", role: "ML Engineer", score: 92, color: "#D97706", badge: "Offer" },
  { company: "Tailspin Toys", role: "Frontend Dev", score: 61, color: "#DC2626", badge: "Applied" },
  { company: "Woodgrove Bank", role: "DevRel Intern", score: 79, color: "#0F172A", badge: "Interview" },
  { company: "Litware", role: "Product Eng", score: 84, color: "#4F46E5", badge: "Applied" },
  { company: "Proseware", role: "SWE Intern", score: 70, color: "#0F172A", badge: "Phone Screen" },
  { company: "Adventure Works", role: "iOS Engineer", score: 55, color: "#E11D48", badge: "Saved" },
  { company: "Alpine Ski House", role: "Fullstack Intern", score: 81, color: "#000000", badge: "Interview" },
  { company: "Wide World Importers", role: "Data Eng Intern", score: 68, color: "#EA580C", badge: "Applied" },
];

const BADGE_COLOR: Record<string, string> = {
  Interview: "#d97706",
  Applied: "#4f46e5",
  Offer: "#059669",
  "Phone Screen": "#7c3aed",
  Saved: "#64748b",
};
const BADGE_BG: Record<string, string> = {
  Interview: "#fffbeb",
  Applied: "#eef2ff",
  Offer: "#ecfdf5",
  "Phone Screen": "#f5f3ff",
  Saved: "#f8fafc",
};

// ─── Animated 3D floating-card background (canvas) ────────────────────────────
function useFloatingCards(ref: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    if (!ref.current) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;

    const dpr = window.devicePixelRatio || 1;
    function resize() {
      const W = canvas.offsetWidth;
      const H = canvas.offsetHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    const W = () => canvas.offsetWidth;
    const H = () => canvas.offsetHeight;

    // 3D orbit field: each card travels an elliptical path around the center while its
    // depth (z) oscillates independently, driving scale/blur — a clear, continuous "floating
    // in 3D space" read rather than a barely-there ambient drift.
    const state = CARDS.map((d, i) => {
      const baseRadius = 140 + (i % 5) * 70;
      return {
        d,
        theta: Math.random() * Math.PI * 2,
        speed: (0.006 + Math.random() * 0.01) * (Math.random() < 0.5 ? -1 : 1),
        radiusX: baseRadius,
        radiusY: baseRadius * 0.62,
        zPhase: Math.random() * Math.PI * 2,
        zSpeed: 0.012 + Math.random() * 0.01,
        x: 0,
        y: 0,
        z: 0,
        rot: Math.random() * 24 - 12,
        vrot: (Math.random() - 0.5) * 0.35,
      };
    });

    function drawCard(c: (typeof state)[0]) {
      const depth = (c.z + 1) / 2; // 0 (far) .. 1 (near)
      const sc = 0.55 + depth * 0.45;
      const cw = 176 * sc;
      const ch = 90 * sc;
      const p = 11 * sc;
      const op = 0.28 + depth * 0.5;
      const blur = (1 - depth) * 2.2;

      ctx!.save();
      ctx!.translate(c.x, c.y);
      ctx!.rotate((c.rot * Math.PI) / 180);
      ctx!.globalAlpha = op;
      if (blur > 0.05) (ctx as unknown as { filter: string }).filter = `blur(${blur}px)`;

      ctx!.shadowColor = "rgba(79,70,229,0.16)";
      ctx!.shadowBlur = 20 * sc;
      ctx!.shadowOffsetY = 6 * sc;

      ctx!.fillStyle = "rgba(255,255,255,0.94)";
      ctx!.beginPath();
      (ctx as unknown as { roundRect: (x: number, y: number, w: number, h: number, r: number) => void }).roundRect(
        -cw / 2,
        -ch / 2,
        cw,
        ch,
        9 * sc
      );
      ctx!.fill();
      ctx!.shadowBlur = 0;
      ctx!.shadowOffsetY = 0;

      ctx!.strokeStyle = "rgba(199,210,254,0.9)";
      ctx!.lineWidth = 0.8;
      ctx!.stroke();

      const lx = -cw / 2 + p;
      const ty = -ch / 2 + p;
      const dot = 5.5 * sc;

      ctx!.fillStyle = c.d.color;
      ctx!.beginPath();
      ctx!.arc(lx + dot, ty + dot, dot, 0, Math.PI * 2);
      ctx!.fill();

      ctx!.fillStyle = "#0f172a";
      ctx!.font = `600 ${11 * sc}px Inter,system-ui,sans-serif`;
      ctx!.fillText(c.d.company, lx + dot * 2 + 5 * sc, ty + dot + 4 * sc);

      ctx!.fillStyle = "#64748b";
      ctx!.font = `${9.5 * sc}px Inter,system-ui,sans-serif`;
      ctx!.fillText(c.d.role, lx, ty + dot * 2 + 11 * sc);

      ctx!.fillStyle = "#4f46e5";
      ctx!.font = `700 ${11 * sc}px Inter,system-ui,sans-serif`;
      const scoreW = ctx!.measureText(`${c.d.score}%`).width;
      ctx!.fillText(`${c.d.score}%`, cw / 2 - p - scoreW, ty + 13 * sc);

      const badge = c.d.badge;
      ctx!.font = `500 ${8.5 * sc}px Inter,system-ui,sans-serif`;
      const bw = ctx!.measureText(badge).width + 12 * sc;
      const bx = lx;
      const by = ch / 2 - p - 14 * sc;
      ctx!.fillStyle = BADGE_BG[badge] ?? "#f8fafc";
      ctx!.beginPath();
      (ctx as unknown as { roundRect: (x: number, y: number, w: number, h: number, r: number) => void }).roundRect(
        bx,
        by,
        bw,
        14 * sc,
        7 * sc
      );
      ctx!.fill();
      ctx!.fillStyle = BADGE_COLOR[badge] ?? "#64748b";
      ctx!.fillText(badge, bx + 6 * sc, by + 10 * sc);

      (ctx as unknown as { filter: string }).filter = "none";
      ctx!.restore();
    }

    let t = 0;
    function frame() {
      t += 1;
      ctx!.clearRect(0, 0, W(), H());

      const cx = W() / 2;
      const cy = H() / 2;

      state.forEach((c) => {
        c.theta += c.speed;
        c.x = cx + Math.cos(c.theta) * c.radiusX;
        c.y = cy + Math.sin(c.theta) * c.radiusY;
        c.z = Math.sin(t * c.zSpeed + c.zPhase);
        c.rot += c.vrot;
      });

      // sort far -> near so nearer cards draw on top (adds the fourth "depth" dimension)
      const ordered = [...state].sort((a, b) => a.z - b.z);
      ordered.forEach(drawCard);

      raf = requestAnimationFrame(frame);
    }
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [ref]);
}

function PasswordField({
  isLogin,
}: {
  isLogin: boolean;
}) {
  const [show, setShow] = useState(false);

  return (
    <TextField
      name="password"
      type={show ? "text" : "password"}
      label="Password"
      placeholder="••••••••"
      autoComplete={isLogin ? "current-password" : "new-password"}
      inputProps={{ minLength: 6 }}
      required
      fullWidth
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label={show ? "Hide password" : "Show password"}
              onClick={() => setShow((v) => !v)}
              edge="end"
              size="small"
              tabIndex={-1}
            >
              {show ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useFloatingCards(canvasRef);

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
        position: "relative",
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        overflow: "hidden",
        background: "linear-gradient(160deg, #eef2ff 0%, #f8fafc 55%, #f8fafc 100%)",
      }}
    >
      <Box
        component="canvas"
        ref={canvasRef}
        aria-hidden="true"
        sx={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />

      <Paper
        elevation={0}
        sx={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: 420,
          px: { xs: 3, sm: 5 },
          py: 5,
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "rgba(255,255,255,0.88)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          boxShadow: "0 4px 48px rgba(79,70,229,0.13), 0 1px 4px rgba(0,0,0,0.05)",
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

            <PasswordField isLogin={isLogin} />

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
