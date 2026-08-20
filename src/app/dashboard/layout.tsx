"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BarChartIcon from "@mui/icons-material/BarChart";
import LogoutIcon from "@mui/icons-material/Logout";
import NotificationsIcon from "@mui/icons-material/NotificationsNone";
import PersonIcon from "@mui/icons-material/PersonOutline";
import PsychologyIcon from "@mui/icons-material/Psychology";
import WorkIcon from "@mui/icons-material/WorkOutline";
import AssignmentIcon from "@mui/icons-material/AssignmentOutlined";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useAuthStore } from "@/lib/store";

const DRAWER_WIDTH = 264;

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: BarChartIcon },
  { href: "/dashboard/jobs", label: "Jobs", icon: WorkIcon },
  { href: "/dashboard/applications", label: "Applications", icon: AssignmentIcon },
  { href: "/dashboard/analyze", label: "Analyze", icon: PsychologyIcon },
  { href: "/dashboard/analytics", label: "Analytics", icon: NotificationsIcon },
  { href: "/dashboard/profile", label: "Profile", icon: PersonIcon },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, hydrate, logout } = useAuthStore();

  useEffect(() => {
    hydrate();
    if (!localStorage.getItem("token")) router.replace("/auth/login");
  }, [hydrate, router]);

  return (
    <Box sx={{ display: "flex", minHeight: "100dvh", bgcolor: "background.default" }}>
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            borderRight: "1px solid",
            borderColor: "divider",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ px: 3, py: 2.5 }}>
          <Avatar variant="rounded" sx={{ bgcolor: "primary.main", width: 44, height: 44 }}>
            <WorkIcon />
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight={700}>
              Job Tracker
            </Typography>
            <Typography variant="caption" color="text.secondary">
              AI-powered
            </Typography>
          </Box>
        </Stack>
        <Divider />

        <List sx={{ px: 1.5, py: 2, flex: 1 }}>
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <ListItemButton
                key={item.href}
                component={Link}
                href={item.href}
                selected={active}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  "&.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    "&:hover": { bgcolor: "primary.dark" },
                    "& .MuiListItemIcon-root": { color: "primary.contrastText" },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: active ? "inherit" : "text.secondary" }}>
                  <Icon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }}
                  primary={item.label}
                />
              </ListItemButton>
            );
          })}
        </List>

        <Box sx={{ p: 1.5 }}>
          <ListItemButton
            onClick={() => {
              logout();
              router.push("/auth/login");
            }}
            sx={{ borderRadius: 2, border: "1px solid", borderColor: "divider" }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: "text.secondary" }}>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontSize: 14, fontWeight: 500 }} primary="Sign out" />
          </ListItemButton>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
        <Box
          sx={{
            borderBottom: "1px solid",
            borderColor: "divider",
            px: { xs: 3, md: 4 },
            py: { xs: 3, md: 4 },
            background: "linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ md: "flex-end" }}
            spacing={2}
          >
            <Box>
              <Typography variant="body2" color="primary.main" fontWeight={600}>
                Welcome{user ? `, ${user.full_name.split(" ")[0]}` : ""}
              </Typography>
              <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5 }}>
                Job Application Tracker
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 520 }}>
                Track roles, analyze resume fit, and manage your application pipeline
              </Typography>
            </Box>
            <Chip
              icon={<AutoAwesomeIcon />}
              label="AI-Powered Insights"
              sx={{
                bgcolor: "#eef2ff",
                color: "primary.dark",
                border: "1px solid",
                borderColor: "primary.light",
                px: 1,
                py: 2.5,
                fontWeight: 600,
              }}
            />
          </Stack>
        </Box>

        <Box sx={{ px: { xs: 3, md: 4 }, py: { xs: 3, md: 4 } }}>{children}</Box>
      </Box>
    </Box>
  );
}
