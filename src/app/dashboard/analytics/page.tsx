"use client";

import { useEffect, useState } from "react";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import WorkIcon from "@mui/icons-material/WorkOutline";
import AssignmentIcon from "@mui/icons-material/AssignmentOutlined";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { applicationsApi } from "@/lib/api";
import type { AnalyticsSummary } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  Applied: "#2563eb",
  Interview: "#d97706",
  "Phone screen": "#059669",
  Offer: "#16a34a",
  Rejected: "#dc2626",
  Saved: "#64748b",
};

function pickColor(status: string) {
  return STATUS_COLORS[status] ?? "#64748b";
}

interface KpiProps {
  label: string;
  value: number;
  suffix?: string;
  note: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  noteColor?: string;
}

function KpiCard({ label, value, suffix = "", note, icon: Icon, iconBg, iconColor, noteColor = "text.secondary" }: KpiProps) {
  return (
    <Card sx={{ p: 2.5 }}>
      <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: iconBg, color: iconColor, display: "grid", placeItems: "center", mb: 1.5 }}>
        <Icon fontSize="small" />
      </Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h4" fontWeight={700} sx={{ mt: 0.5, fontFamily: "monospace" }}>
        {value}
        {suffix && (
          <Typography component="span" variant="body1" color="text.secondary" sx={{ ml: 0.25 }}>
            {suffix}
          </Typography>
        )}
      </Typography>
      <Typography variant="caption" sx={{ mt: 0.5, display: "block", color: noteColor }}>
        {note}
      </Typography>
    </Card>
  );
}

function FitGauge({ score }: { score: number }) {
  const R = 54;
  const CIRC = 2 * Math.PI * R;
  const offset = CIRC - (score / 100) * CIRC;

  return (
    <Box sx={{ position: "relative", height: 128, width: 128, mx: "auto" }}>
      <svg viewBox="0 0 130 130" width={128} height={128} role="img" aria-label={`Average fit score: ${score}%`}>
        <circle cx="65" cy="65" r={R} fill="none" stroke="#f1f5f9" strokeWidth="11" />
        <circle
          cx="65"
          cy="65"
          r={R}
          fill="none"
          stroke="#7c3aed"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          transform="rotate(-90 65 65)"
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <Box sx={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <Typography variant="h5" fontWeight={700} sx={{ color: "#7c3aed", fontFamily: "monospace" }}>
          {score}%
        </Typography>
        <Typography variant="caption" color="text.secondary">
          avg fit
        </Typography>
      </Box>
    </Box>
  );
}

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    applicationsApi
      .analytics()
      .then(setSummary)
      .catch(() => setSummary(null));
  }, []);

  const statusEntries = Object.entries(summary?.status_counts ?? {});
  const total = statusEntries.reduce((a, [, v]) => a + v, 0);

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <KpiCard label="Jobs saved" value={summary?.total_jobs ?? 0} note="Total in pipeline" icon={WorkIcon} iconBg="#eff6ff" iconColor="#2563eb" />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <KpiCard
            label="Applications sent"
            value={summary?.total_applications ?? 0}
            note="Tracked with contacts"
            icon={AssignmentIcon}
            iconBg="#ecfdf5"
            iconColor="#059669"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <KpiCard
            label="Avg. fit score"
            value={summary?.average_fit_score ?? 0}
            suffix="%"
            note="Across analysed jobs"
            icon={TrackChangesIcon}
            iconBg="#f5f3ff"
            iconColor="#7c3aed"
          />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <KpiCard
            label="Follow-ups due"
            value={summary?.follow_ups_due ?? 0}
            note="Action needed"
            icon={NotificationsActiveIcon}
            iconBg="#fffbeb"
            iconColor="#d97706"
            noteColor="warning.main"
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ p: 3 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 1, mb: 2, display: "block" }}>
              Application pipeline
            </Typography>

            {total > 0 && (
              <Box sx={{ mb: 3 }}>
                <Stack direction="row" sx={{ height: 14, borderRadius: 999, overflow: "hidden" }}>
                  {statusEntries.map(([status, count]) => (
                    <Box key={status} sx={{ width: `${(count / total) * 100}%`, bgcolor: pickColor(status) }} />
                  ))}
                </Stack>
                <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ mt: 1.5 }}>
                  {statusEntries.map(([status]) => (
                    <Stack key={status} direction="row" spacing={0.75} alignItems="center">
                      <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: pickColor(status) }} />
                      <Typography variant="caption" color="text.secondary">
                        {status}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            )}

            <Stack spacing={2}>
              {statusEntries.map(([status, count]) => {
                const pct = total > 0 ? (count / total) * 100 : 0;
                return (
                  <Box key={status}>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                      <Typography variant="body2" fontWeight={600}>
                        {status}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontFamily: "monospace" }}>
                        {count}
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={pct}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        bgcolor: "grey.100",
                        "& .MuiLinearProgress-bar": { bgcolor: pickColor(status) },
                      }}
                    />
                  </Box>
                );
              })}

              {statusEntries.length === 0 && (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
                  No applications tracked yet.
                </Typography>
              )}
            </Stack>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={2}>
            <Card sx={{ p: 3, textAlign: "center" }}>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ textTransform: "uppercase", letterSpacing: 1, mb: 2, display: "block", textAlign: "left" }}
              >
                Fit score
              </Typography>
              <FitGauge score={summary?.average_fit_score ?? 0} />
            </Card>

            <Card sx={{ p: 2.5, bgcolor: "#fffbeb", borderColor: "#fde68a" }}>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
                <EventAvailableIcon sx={{ fontSize: 16, color: "#b45309" }} />
                <Typography variant="caption" fontWeight={700} sx={{ color: "#b45309" }}>
                  Follow-ups due
                </Typography>
              </Stack>
              <Typography variant="h4" fontWeight={700} sx={{ color: "#d97706", fontFamily: "monospace" }}>
                {summary?.follow_ups_due ?? 0}
              </Typography>
              <Typography variant="caption" sx={{ color: "#d97706" }}>
                applications to chase
              </Typography>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
}
