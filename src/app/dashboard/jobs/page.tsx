"use client";

import { useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BusinessIcon from "@mui/icons-material/Business";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import LaunchIcon from "@mui/icons-material/Launch";
import PlaceIcon from "@mui/icons-material/PlaceOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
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
import { analyzeApi, jobsApi } from "@/lib/api";
import type { AIAnalysisResult, Job, Status } from "@/types";

const STATUSES: Status[] = ["Applied", "Interview", "Offer", "Rejected"];

const STATUS_COLOR: Record<Status, "info" | "warning" | "success" | "error"> = {
  Applied: "info",
  Interview: "warning",
  Offer: "success",
  Rejected: "error",
};

function StatusChip({ status }: { status: Status }) {
  return <Chip label={status} color={STATUS_COLOR[status]} size="small" variant="outlined" />;
}

function ScoreRing({ score }: { score: number }) {
  const R = 20;
  const CIRC = 2 * Math.PI * R;
  const offset = CIRC - (score / 100) * CIRC;
  const color = score >= 70 ? "#059669" : score >= 45 ? "#d97706" : "#dc2626";

  return (
    <Box sx={{ position: "relative", height: 48, width: 48, flexShrink: 0 }}>
      <svg viewBox="0 0 48 48" width={48} height={48} role="img" aria-label={`${score}% fit score`}>
        <circle cx="24" cy="24" r={R} fill="none" stroke="#e2e8f0" strokeWidth="5" />
        <circle
          cx="24"
          cy="24"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          transform="rotate(-90 24 24)"
          style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Typography variant="caption" fontWeight={700} sx={{ color, fontFamily: "monospace" }}>
          {score}
        </Typography>
      </Box>
    </Box>
  );
}

function AnalysisCol({
  title,
  items,
  color,
}: {
  title: string;
  items: string[];
  color: string;
}) {
  return (
    <Paper variant="outlined" sx={{ p: 1.5, height: "100%" }}>
      <Typography
        variant="caption"
        sx={{ color, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", display: "block", mb: 1 }}
      >
        {title}
      </Typography>
      <Stack spacing={0.75}>
        {items.map((item) => (
          <Stack key={item} direction="row" spacing={1} alignItems="flex-start">
            <Box sx={{ mt: 0.7, height: 6, width: 6, borderRadius: "50%", bgcolor: color, flexShrink: 0 }} />
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
              {item}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}

function AddJobDialog({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (formData: FormData) => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(new FormData(e.currentTarget));
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          Add job
          <IconButton onClick={onClose} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.25 }}>
            <Grid size={6}>
              <TextField name="company" label="Company" placeholder="e.g. Stripe" required fullWidth />
            </Grid>
            <Grid size={6}>
              <TextField name="title" label="Role title" placeholder="e.g. SWE Intern" required fullWidth />
            </Grid>
            <Grid size={6}>
              <FormControl fullWidth size="small">
                <InputLabel id="status-label">Status</InputLabel>
                <Select labelId="status-label" name="status" label="Status" defaultValue="Applied">
                  {STATUSES.map((s) => (
                    <MenuItem key={s} value={s}>
                      {s}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={6}>
              <TextField name="location" label="Location" placeholder="San Francisco, CA" fullWidth />
            </Grid>
            <Grid size={12}>
              <TextField name="url" label="Job URL" type="url" placeholder="https://..." fullWidth />
            </Grid>
            <Grid size={12}>
              <TextField
                name="description"
                label="Job description"
                helperText="Needed for AI scoring"
                placeholder="Paste the full job description…"
                required
                multiline
                minRows={5}
                fullWidth
              />
            </Grid>
            <Grid size={12}>
              <TextField
                name="notes"
                label="Notes"
                placeholder="Referral contact, prep notes…"
                multiline
                minRows={2}
                fullWidth
              />
            </Grid>
          </Grid>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving…" : "Save job"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selected, setSelected] = useState<Job | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    const data = await jobsApi.list();
    setJobs(data);
    setSelected((cur) => data.find((j) => j.id === cur?.id) ?? data[0] ?? null);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  async function handleCreate(formData: FormData) {
    await jobsApi.create({
      company: String(formData.get("company")),
      title: String(formData.get("title")),
      status: String(formData.get("status")) as Status,
      location: String(formData.get("location") || ""),
      url: String(formData.get("url") || ""),
      description: String(formData.get("description")),
      notes: String(formData.get("notes") || ""),
    });
    await load();
  }

  async function updateStatus(job: Job, status: Status) {
    const updated = await jobsApi.update(job.id, { status });
    setJobs((items) => items.map((i) => (i.id === job.id ? updated : i)));
    setSelected(updated);
  }

  async function runAnalysis(job: Job) {
    setLoadingAI(true);
    setAnalysis(null);
    try {
      const result = await analyzeApi.job(job.id);
      setAnalysis(result);
      await load();
    } finally {
      setLoadingAI(false);
    }
  }

  async function deleteJob(job: Job) {
    if (!confirm(`Delete "${job.title}" at ${job.company}?`)) return;
    setDeleting(true);
    try {
      await jobsApi.remove(job.id);
      setAnalysis(null);
      await load();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <AddJobDialog open={showModal} onClose={() => setShowModal(false)} onSave={handleCreate} />

      <Paper variant="outlined" sx={{ display: "grid", gridTemplateColumns: "280px 1fr", height: "calc(100dvh - 220px)", minHeight: 520, overflow: "hidden" }}>
        {/* Left panel */}
        <Box sx={{ display: "flex", flexDirection: "column", borderRight: "1px solid", borderColor: "divider" }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.75, borderBottom: "1px solid", borderColor: "divider" }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" fontWeight={700}>
                Jobs
              </Typography>
              <Chip label={jobs.length} size="small" sx={{ height: 20, fontFamily: "monospace" }} />
            </Stack>
            <Button size="small" variant="contained" color="secondary" startIcon={<AddIcon fontSize="small" />} onClick={() => setShowModal(true)}>
              Add job
            </Button>
          </Stack>

          <Box sx={{ flex: 1, overflowY: "auto", p: 1.5 }}>
            {jobs.length === 0 ? (
              <Stack alignItems="center" spacing={1} sx={{ py: 8, textAlign: "center" }}>
                <BusinessIcon sx={{ color: "grey.300" }} />
                <Typography variant="body2" fontWeight={600}>
                  No jobs yet
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Add a role to start tracking.
                </Typography>
              </Stack>
            ) : (
              <Stack spacing={0.75}>
                {jobs.map((job) => {
                  const isActive = selected?.id === job.id;
                  return (
                    <Paper
                      key={job.id}
                      variant="outlined"
                      onClick={() => {
                        setSelected(job);
                        setAnalysis(null);
                      }}
                      sx={{
                        cursor: "pointer",
                        borderColor: isActive ? "divider" : "transparent",
                        bgcolor: isActive ? "grey.50" : "transparent",
                        borderLeft: isActive ? "3px solid" : "3px solid transparent",
                        borderLeftColor: isActive ? "secondary.main" : "transparent",
                        px: 1.5,
                        py: 1.25,
                        "&:hover": { bgcolor: "grey.50" },
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {job.title}
                          </Typography>
                          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                            <BusinessIcon sx={{ fontSize: 12, color: "text.secondary" }} />
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {job.company}
                            </Typography>
                          </Stack>
                        </Box>
                        <StatusChip status={job.status} />
                      </Stack>
                      {job.fit_score != null && (
                        <Typography variant="caption" color="primary.main" fontWeight={700} sx={{ mt: 1, display: "block", fontFamily: "monospace" }}>
                          {job.fit_score}% fit
                        </Typography>
                      )}
                    </Paper>
                  );
                })}
              </Stack>
            )}
          </Box>
        </Box>

        {/* Right panel */}
        <Box sx={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {selected ? (
            <>
              <Box sx={{ px: 3, py: 2, borderBottom: "1px solid", borderColor: "divider" }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.3 }}>
                      {selected.title}
                    </Typography>
                    <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ mt: 0.75 }} alignItems="center">
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <BusinessIcon sx={{ fontSize: 15, color: "text.secondary" }} />
                        <Typography variant="body2" color="text.secondary">
                          {selected.company}
                        </Typography>
                      </Stack>
                      {selected.location && (
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <PlaceIcon sx={{ fontSize: 15, color: "text.secondary" }} />
                          <Typography variant="body2" color="text.secondary">
                            {selected.location}
                          </Typography>
                        </Stack>
                      )}
                      {selected.url && (
                        <Stack
                          component="a"
                          href={selected.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          direction="row"
                          spacing={0.5}
                          alignItems="center"
                          sx={{ color: "primary.main", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}
                        >
                          <LaunchIcon sx={{ fontSize: 15 }} />
                          <Typography variant="body2" color="inherit">
                            View posting
                          </Typography>
                        </Stack>
                      )}
                    </Stack>
                  </Box>

                  <Stack direction="row" spacing={1} flexShrink={0}>
                    <FormControl size="small" sx={{ minWidth: 130 }}>
                      <Select value={selected.status} onChange={(e) => updateStatus(selected, e.target.value as Status)}>
                        {STATUSES.map((s) => (
                          <MenuItem key={s} value={s}>
                            {s}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <Button
                      variant="contained"
                      color="secondary"
                      startIcon={loadingAI ? <CircularProgress size={14} color="inherit" /> : <AutoAwesomeIcon fontSize="small" />}
                      disabled={loadingAI}
                      onClick={() => runAnalysis(selected)}
                    >
                      {loadingAI ? "Analyzing…" : "AI score"}
                    </Button>

                    <IconButton
                      aria-label="Delete job"
                      disabled={deleting}
                      onClick={() => deleteJob(selected)}
                      sx={{ border: "1px solid", borderColor: "divider", "&:hover": { borderColor: "error.main", color: "error.main", bgcolor: "error.50" } }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
              </Box>

              <Box sx={{ flex: 1, overflowY: "auto", px: 3, py: 2.5 }}>
                <Stack spacing={2.5}>
                  {selected.fit_score != null && !analysis && (
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50", display: "flex", alignItems: "center", gap: 2 }}>
                      <ScoreRing score={selected.fit_score} />
                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 1 }}>
                          Saved fit score
                        </Typography>
                        {selected.ai_feedback && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {selected.ai_feedback}
                          </Typography>
                        )}
                      </Box>
                    </Paper>
                  )}

                  {analysis && (
                    <Stack spacing={1.5}>
                      <Paper variant="outlined" sx={{ p: 2, bgcolor: "#eef2ff", borderColor: "primary.light", display: "flex", alignItems: "center", gap: 2 }}>
                        <ScoreRing score={analysis.fit_score} />
                        <Box>
                          <Typography variant="caption" color="primary.main" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 1 }}>
                            AI fit score
                          </Typography>
                          <Typography variant="body2" sx={{ mt: 0.5 }}>
                            {analysis.summary}
                          </Typography>
                        </Box>
                      </Paper>

                      <Grid container spacing={1.5}>
                        <Grid size={4}>
                          <AnalysisCol title="Strengths" items={analysis.strengths} color="#059669" />
                        </Grid>
                        <Grid size={4}>
                          <AnalysisCol title="Gaps" items={analysis.gaps} color="#d97706" />
                        </Grid>
                        <Grid size={4}>
                          <AnalysisCol title="Resume edits" items={analysis.suggested_edits} color="#4f46e5" />
                        </Grid>
                      </Grid>
                    </Stack>
                  )}

                  {selected.description && (
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 1, mb: 1, display: "block" }}>
                        Job description
                      </Typography>
                      <Box sx={{ maxHeight: 208, overflow: "auto", whiteSpace: "pre-wrap" }}>
                        <Typography variant="body2" color="text.secondary">
                          {selected.description}
                        </Typography>
                      </Box>
                    </Paper>
                  )}

                  {selected.notes && (
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 1, mb: 1, display: "block" }}>
                        Notes
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selected.notes}
                      </Typography>
                    </Paper>
                  )}
                </Stack>
              </Box>
            </>
          ) : (
            <Stack flex={1} alignItems="center" justifyContent="center" spacing={1.5} sx={{ textAlign: "center" }}>
              <BusinessIcon sx={{ fontSize: 28, color: "grey.300" }} />
              <Box>
                <Typography variant="body2" fontWeight={700}>
                  No job selected
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Pick a role from the list or{" "}
                  <Box
                    component="span"
                    onClick={() => setShowModal(true)}
                    sx={{ color: "primary.main", cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                  >
                    add one
                  </Box>
                  .
                </Typography>
              </Box>
            </Stack>
          )}
        </Box>
      </Paper>
    </>
  );
}
