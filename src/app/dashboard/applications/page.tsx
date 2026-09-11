"use client";

import { useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import EventIcon from "@mui/icons-material/EventOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import MailIcon from "@mui/icons-material/MailOutline";
import StickyNote2Icon from "@mui/icons-material/StickyNote2Outlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CardBase from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { applicationsApi } from "@/lib/api";
import type { Application, Status } from "@/types";

const statuses: Status[] = ["Applied", "Interview", "Offer", "Rejected"];

const STATUS_COLOR: Record<Status, "info" | "warning" | "success" | "error"> = {
  Applied: "info",
  Interview: "warning",
  Offer: "success",
  Rejected: "error",
};

// <input type="datetime-local"> gives local wall-clock time with no zone
// ("2026-09-20T14:30"). Convert it to an absolute UTC instant here, or a server
// running in another timezone stores - and later shows - the wrong hour.
function localInputToIso(value: FormDataEntryValue | null): string | undefined {
  const raw = String(value || "");
  if (!raw) return undefined;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);

  async function load() {
    setApplications(await applicationsApi.list());
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function create(formData: FormData) {
    await applicationsApi.create({
      company: String(formData.get("company")),
      title: String(formData.get("title")),
      status: String(formData.get("status")) as Status,
      source: String(formData.get("source") || ""),
      contact_name: String(formData.get("contact_name") || ""),
      contact_email: String(formData.get("contact_email") || "") || undefined,
      follow_up_date: localInputToIso(formData.get("follow_up_date")),
      reminder_note: String(formData.get("reminder_note") || ""),
      notes: String(formData.get("notes") || ""),
    });
    await load();
  }

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, lg: 4 }}>
        <CardBase sx={{ p: 3, height: "fit-content" }} component="form" action={create}>
          <Stack direction="row" spacing={1.5} sx={{ mb: 3 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: "#dcfce7",
                color: "success.main",
                display: "grid",
                placeItems: "center",
              }}
            >
              <AddIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                Track Application
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Log contacts, follow-ups
              </Typography>
            </Box>
          </Stack>

          <Stack spacing={2.25}>
            <Grid container spacing={2}>
              <Grid size={6}>
                <TextField name="company" label="Company" placeholder="Company name" required fullWidth />
              </Grid>
              <Grid size={6}>
                <TextField name="title" label="Job Title" placeholder="Position" required fullWidth />
              </Grid>
            </Grid>

            <FormControl fullWidth size="small">
              <InputLabel id="app-status-label">Status</InputLabel>
              <Select labelId="app-status-label" name="status" label="Status" defaultValue="Applied">
                {statuses.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField name="source" label="Source" placeholder="e.g. LinkedIn, Job Board" fullWidth />

            <Divider />

            <TextField name="contact_name" label="Contact Name" placeholder="Hiring manager name" fullWidth />
            <TextField name="contact_email" label="Contact Email" type="email" placeholder="Contact email" fullWidth />
            <TextField
              name="follow_up_date"
              label="Follow-up Date"
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField name="reminder_note" label="Reminder Note" placeholder="What to follow up about?" multiline minRows={2} fullWidth />
            <TextField name="notes" label="Additional Notes" placeholder="Any other notes..." multiline minRows={2} fullWidth />

            <Button type="submit" variant="contained" color="success" size="large">
              Save Application
            </Button>
          </Stack>
        </CardBase>
      </Grid>

      <Grid size={{ xs: 12, lg: 8 }}>
        <Stack spacing={2}>
          {applications.length === 0 ? (
            <Paper variant="outlined" sx={{ py: 7, textAlign: "center", borderStyle: "dashed", bgcolor: "grey.50" }}>
              <MailIcon sx={{ fontSize: 32, color: "grey.400", mb: 1.5 }} />
              <Typography variant="body2" fontWeight={600}>
                No applications tracked yet
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Add your first application above
              </Typography>
            </Paper>
          ) : (
            applications.map((application) => (
              <CardBase
                key={application.id}
                sx={{
                  p: 2.5,
                  transition: "box-shadow .2s",
                  "&:hover": { boxShadow: "0 4px 16px rgba(15,23,42,0.08)" },
                  "&:hover .app-delete": { opacity: 1 },
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2} flexWrap="wrap">
                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Typography variant="subtitle1" fontWeight={700}>
                      {application.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                      {application.company}
                    </Typography>
                  </Box>
                  <Chip label={application.status} color={STATUS_COLOR[application.status]} size="small" />
                </Stack>

                <Stack spacing={1} sx={{ mt: 2 }}>
                  {application.source && (
                    <Typography variant="caption" color="text.secondary">
                      <Box component="span" fontWeight={600} color="text.primary">
                        Source:
                      </Box>{" "}
                      {application.source}
                    </Typography>
                  )}

                  {application.contact_email && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <MailIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                      <Typography variant="body2" color="text.secondary" sx={{ wordBreak: "break-all" }}>
                        {application.contact_email}
                      </Typography>
                    </Stack>
                  )}

                  {application.follow_up_date && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <EventIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                      <Typography variant="body2" color="text.secondary">
                        Follow up {new Date(application.follow_up_date).toLocaleDateString()} at{" "}
                        {new Date(application.follow_up_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </Typography>
                    </Stack>
                  )}

                  {application.reminder_note && (
                    <Paper
                      variant="outlined"
                      sx={{ mt: 1, py: 1, px: 1.5, bgcolor: "#fffbeb", borderColor: "#fde68a", borderLeft: "4px solid #facc15" }}
                    >
                      <Stack direction="row" spacing={1} alignItems="flex-start">
                        <StickyNote2Icon sx={{ fontSize: 16, color: "#b45309", mt: 0.25 }} />
                        <Typography variant="body2" sx={{ color: "#92400e" }}>
                          {application.reminder_note}
                        </Typography>
                      </Stack>
                    </Paper>
                  )}
                </Stack>

                <Button
                  className="app-delete"
                  size="small"
                  color="error"
                  variant="outlined"
                  startIcon={<DeleteIcon fontSize="small" />}
                  sx={{ mt: 2, opacity: { xs: 1, sm: 0 }, transition: "opacity .2s" }}
                  onClick={async () => {
                    await applicationsApi.remove(application.id);
                    await load();
                  }}
                >
                  Delete
                </Button>
              </CardBase>
            ))
          )}
        </Stack>
      </Grid>
    </Grid>
  );
}
