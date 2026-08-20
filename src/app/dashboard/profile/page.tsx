"use client";

import { useEffect, useState } from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircleOutline";
import CloudUploadIcon from "@mui/icons-material/CloudUploadOutlined";
import DescriptionIcon from "@mui/icons-material/DescriptionOutlined";
import SaveIcon from "@mui/icons-material/SaveOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { resumeApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

const GOOD_LENGTH = 1500;
const MAX_DISPLAY = 5000;

type Tab = "paste" | "upload";

function ResumeMeter({ length }: { length: number }) {
  const pct = Math.min((length / MAX_DISPLAY) * 100, 100);

  const [color, hint] =
    length < 500
      ? ["error" as const, "Add more detail — short resumes score poorly."]
      : length < GOOD_LENGTH
      ? ["warning" as const, "Good start. Add projects and experience for better scores."]
      : ["success" as const, "Resume looks solid. Save to use it for scoring."];

  return (
    <Box sx={{ mt: 1.5 }}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <LinearProgress variant="determinate" value={pct} color={color} sx={{ flex: 1, height: 4, borderRadius: 2, bgcolor: "grey.100" }} />
        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: "monospace", flexShrink: 0 }}>
          {length.toLocaleString()} chars
        </Typography>
      </Stack>
      {length > 0 && (
        <Typography variant="caption" color={`${color}.main`} sx={{ mt: 0.75, display: "block" }}>
          {hint}
        </Typography>
      )}
    </Box>
  );
}

function StatusChip({ saved, length }: { saved: boolean; length: number }) {
  if (saved && length > 0) {
    return <Chip icon={<CheckCircleIcon />} label={`${length.toLocaleString()} chars saved`} color="success" size="small" variant="outlined" />;
  }
  if (length > 0) {
    return <Chip label="Unsaved changes" color="warning" size="small" variant="outlined" />;
  }
  return <Chip label="No resume saved" size="small" variant="outlined" />;
}

function SkillsDisplay({ skills, summary }: { skills?: string; summary?: string }) {
  if (!skills && !summary) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Skills and a summary will appear here once your resume is saved.
      </Typography>
    );
  }
  const chips = skills?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  return (
    <Stack spacing={2} sx={{ mt: 2 }}>
      {summary && (
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
          {summary}
        </Typography>
      )}
      {chips.length > 0 && (
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase", letterSpacing: 1, mb: 1, display: "block" }}>
            Detected skills
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {chips.map((s) => (
              <Chip key={s} label={s} size="small" sx={{ bgcolor: "#eef2ff", color: "primary.dark" }} />
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  );
}

function DropZone({ onFileRead }: { onFileRead: (text: string, name: string) => void }) {
  const [over, setOver] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);

  const readFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onFileRead(text, file.name);
      setLoaded(file.name);
    };
    reader.readAsText(file);
  };

  return (
    <Box>
      <Box
        component="label"
        onDragOver={(e: React.DragEvent) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e: React.DragEvent) => {
          e.preventDefault();
          setOver(false);
          readFile(e.dataTransfer.files[0]);
        }}
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          borderRadius: 2,
          border: "1px dashed",
          borderColor: over ? "primary.main" : "divider",
          bgcolor: over ? "#eef2ff" : "transparent",
          px: 3,
          py: 5,
          textAlign: "center",
          cursor: "pointer",
          transition: "all .2s",
          "&:hover": { borderColor: "grey.400", bgcolor: "grey.50" },
        }}
      >
        <CloudUploadIcon sx={{ fontSize: 32, color: over ? "primary.main" : "grey.400" }} />
        <Box>
          <Typography variant="body2" fontWeight={600}>
            Drop your resume here
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Accepts .txt or .md · max 500 KB
          </Typography>
        </Box>
        <Box
          component="input"
          type="file"
          accept=".txt,.md"
          aria-label="Upload resume file"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => e.target.files && readFile(e.target.files[0])}
          sx={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
        />
      </Box>

      {loaded && (
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 1.5 }}>
          <CheckCircleIcon sx={{ fontSize: 14, color: "success.main" }} />
          <Typography variant="caption" color="success.main">
            {loaded} loaded — switch to &quot;Paste text&quot; to review and save.
          </Typography>
        </Stack>
      )}
    </Box>
  );
}

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();

  const [tab, setTab] = useState<Tab>("paste");
  const [text, setText] = useState(user?.resume_text ?? "");
  const [saving, setSaving] = useState(false);
  const [savedOnce, setSavedOnce] = useState(!!user?.resume_text);
  const [isDirty, setIsDirty] = useState(false);
  const [flashSaved, setFlash] = useState(false);

  useEffect(() => {
    setText(user?.resume_text ?? "");
    setSavedOnce(!!user?.resume_text);
  }, [user?.resume_text]);

  const handleChange = (val: string) => {
    setText(val);
    setIsDirty(true);
    setFlash(false);
  };

  const handleFileRead = (content: string) => {
    setText(content);
    setIsDirty(true);
    setTab("paste");
  };

  const handleSave = async () => {
    if (!text.trim() || text.length < 50) return;
    setSaving(true);
    try {
      const updated = await resumeApi.update(text);
      setUser(updated);
      setSavedOnce(true);
      setIsDirty(false);
      setFlash(true);
      setTimeout(() => setFlash(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const pillSaved = savedOnce && !isDirty;

  return (
    <Box sx={{ maxWidth: 720 }}>
      <Card>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          spacing={2}
          sx={{ px: 3, py: 2.5, borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: "#eef2ff",
                color: "primary.main",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <DescriptionIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                Resume profile
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Powers fit scoring and analysis on every saved job.
              </Typography>
            </Box>
          </Stack>
          <StatusChip saved={pillSaved} length={text.length} />
        </Stack>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: "1px solid", borderColor: "divider" }} variant="fullWidth">
          <Tab label="Paste text" value="paste" />
          <Tab label="Upload file" value="upload" />
        </Tabs>

        {tab === "paste" && (
          <Box sx={{ p: 3 }}>
            <TextField
              value={text}
              onChange={(e) => handleChange(e.target.value)}
              placeholder="Paste your full resume here — work experience, skills, education, and projects. More detail = better AI scores."
              multiline
              minRows={16}
              fullWidth
              sx={{ "& .MuiInputBase-input": { fontFamily: "monospace", fontSize: 13 } }}
            />

            <ResumeMeter length={text.length} />

            <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2.5 }}>
              <Button
                variant="contained"
                color="secondary"
                startIcon={<SaveIcon fontSize="small" />}
                disabled={saving || !isDirty || text.length < 50}
                onClick={handleSave}
              >
                {saving ? "Saving…" : "Save resume"}
              </Button>

              {flashSaved && (
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <CheckCircleIcon sx={{ fontSize: 14, color: "success.main" }} />
                  <Typography variant="caption" color="success.main" fontWeight={600}>
                    Saved
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Box>
        )}

        {tab === "upload" && (
          <Box sx={{ p: 3 }}>
            <DropZone onFileRead={handleFileRead} />
            <SkillsDisplay skills={user?.resume_skills ?? undefined} summary={user?.resume_summary ?? undefined} />
          </Box>
        )}
      </Card>
    </Box>
  );
}
