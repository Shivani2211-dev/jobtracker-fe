"use client";

import { useEffect, useState } from "react";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import WorkIcon from "@mui/icons-material/WorkOutline";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { jobsApi } from "@/lib/api";
import type { Job, Status } from "@/types";

const statuses: Status[] = ["Applied", "Interview", "Offer", "Rejected"];

const STATUS_BAR_COLOR: Record<Status, "primary" | "success" | "warning" | "error"> = {
  Applied: "primary",
  Interview: "warning",
  Offer: "success",
  Rejected: "error",
};

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    jobsApi.list().then(setJobs).catch(() => setJobs([]));
  }, []);

  const counts = statuses.map((status) => ({
    status,
    count: jobs.filter((job) => job.status === status).length,
  }));
  const max = Math.max(1, ...counts.map((item) => item.count));
  const scoredJobs = jobs.filter((job) => job.fit_score);
  const avg = scoredJobs.length
    ? Math.round(scoredJobs.reduce((sum, job) => sum + (job.fit_score || 0), 0) / scoredJobs.length)
    : 0;

  return (
    <Stack spacing={4}>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <Metric icon={WorkIcon} label="Tracked Roles" value={jobs.length} note="Active in pipeline" color="primary" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <Metric
            icon={EventAvailableIcon}
            label="Interviews"
            value={counts.find((x) => x.status === "Interview")?.count || 0}
            note="Scheduled conversations"
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
          <Metric icon={TrackChangesIcon} label="Avg AI Fit Score" value={`${avg}%`} note="Resume alignment" color="secondary" />
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 3 }}>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Application Pipeline
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Flow from application to offer
              </Typography>
            </Box>
            <Avatar sx={{ bgcolor: "grey.100", color: "grey.500", width: 40, height: 40 }}>
              <ArrowOutwardIcon fontSize="small" />
            </Avatar>
          </Stack>

          <Stack spacing={2.5}>
            {counts.map((item) => (
              <Stack key={item.status} direction="row" spacing={2} alignItems="center">
                <Typography variant="body2" fontWeight={600} sx={{ width: 96, flexShrink: 0 }}>
                  {item.status}
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <LinearProgress
                    variant="determinate"
                    value={(item.count / max) * 100}
                    color={STATUS_BAR_COLOR[item.status]}
                    sx={{ height: 8, borderRadius: 4, bgcolor: "grey.100" }}
                  />
                </Box>
                <Typography variant="body2" fontWeight={700} sx={{ width: 32, textAlign: "right" }}>
                  {item.count}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  note,
  color,
}: {
  icon: React.ComponentType<{ fontSize?: "small" | "medium" | "large" }>;
  label: string;
  value: string | number;
  note: string;
  color: "primary" | "success" | "secondary";
}) {
  return (
    <Card
      sx={{
        bgcolor: color === "primary" ? "#eff6ff" : color === "success" ? "#ecfdf5" : "#f5f3ff",
        height: "100%",
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 48, height: 48 }}>
            <Icon fontSize="medium" />
          </Avatar>
          <Chip label="Live" size="small" color={color === "secondary" ? "secondary" : color} variant="outlined" />
        </Stack>
        <Typography variant="body2" color="text.secondary" fontWeight={600}>
          {label}
        </Typography>
        <Typography variant="h4" fontWeight={700} sx={{ mt: 1 }}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
          {note}
        </Typography>
      </CardContent>
    </Card>
  );
}
