"use client";

import { useState } from "react";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CheckCircleIcon from "@mui/icons-material/CheckCircleOutline";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import FactCheckIcon from "@mui/icons-material/FactCheckOutlined";
import PsychologyIcon from "@mui/icons-material/PsychologyOutlined";
import ReportProblemIcon from "@mui/icons-material/ReportProblemOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { analyzeApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import type { AIAnalysisResult, TailorResult } from "@/types";

export default function AnalyzePage() {
  const user = useAuthStore((state) => state.user);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [tailored, setTailored] = useState<TailorResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    setTailored(null);
    try {
      const job_description = String(formData.get("job_description"));
      const resume_text = String(formData.get("resume_text") || user?.resume_text || "");
      setResult(await analyzeApi.instant({ job_description, resume_text }));
      const company = String(formData.get("company") || "the company");
      const title = String(formData.get("title") || "this role");
      const [letter, interview, tailor] = await Promise.all([
        analyzeApi.coverLetter({ job_description, company, title, resume_text }),
        analyzeApi.interviewQuestions({ job_description, resume_text }),
        // Tailoring needs a resume; without one it is skipped rather than
        // failing the whole analysis.
        analyzeApi.tailor({ job_description, resume_text }).catch(() => null),
      ]);
      setCoverLetter(letter.cover_letter);
      setQuestions(interview.questions);
      setTailored(tailor);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, lg: 6 }}>
        <Card component="form" action={submit} sx={{ p: 3 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 3 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2,
                bgcolor: "#eff6ff",
                color: "info.main",
                display: "grid",
                placeItems: "center",
              }}
            >
              <PsychologyIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                Instant AI resume fit
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Paste a job description and compare it against your resume.
              </Typography>
            </Box>
          </Stack>

          <Stack spacing={2}>
            <Grid container spacing={2}>
              <Grid size={6}>
                <TextField name="company" label="Company" placeholder="Company for cover letter" fullWidth />
              </Grid>
              <Grid size={6}>
                <TextField name="title" label="Role title" placeholder="Role title" fullWidth />
              </Grid>
            </Grid>
            <TextField name="job_description" label="Job description" placeholder="Paste job description" required multiline minRows={10} fullWidth />
            <TextField
              name="resume_text"
              label="Resume text"
              placeholder="Paste resume text, or leave blank to use your saved profile resume"
              multiline
              minRows={6}
              fullWidth
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon fontSize="small" />}
            >
              {loading ? "Analyzing..." : "Analyze fit"}
            </Button>
          </Stack>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <Card sx={{ p: 3 }}>
          {result ? (
            <Stack spacing={2.5}>
              <Paper sx={{ p: 2.5, bgcolor: "secondary.main", color: "white", border: "none" }}>
                <Typography variant="body2" sx={{ color: "primary.light" }}>
                  Resume match
                </Typography>
                <Typography variant="h2" fontWeight={700} sx={{ mt: 0.5 }}>
                  {result.fit_score}%
                </Typography>
                <Typography variant="body2" sx={{ mt: 1.5, opacity: 0.85 }}>
                  {result.summary}
                </Typography>
              </Paper>

              <Panel icon={CheckCircleIcon} title="Strengths" items={result.strengths} />
              <Panel icon={ReportProblemIcon} title="Gaps" items={result.gaps} />
              <Panel icon={AutoAwesomeIcon} title="Suggested edits" items={result.suggested_edits} />

              {tailored && <TailorPanel result={tailored} />}

              {coverLetter && (
                <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    Cover letter
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
                    {coverLetter}
                  </Typography>
                </Paper>
              )}

              {questions.length > 0 && <Panel icon={PsychologyIcon} title="Interview questions" items={questions} />}
            </Stack>
          ) : (
            <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 420, textAlign: "center" }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  bgcolor: "#eff6ff",
                  color: "info.main",
                  display: "grid",
                  placeItems: "center",
                  mb: 2,
                }}
              >
                <AutoAwesomeIcon />
              </Box>
              <Typography variant="subtitle1" fontWeight={700}>
                Ready when the JD is
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                You will see match score, gaps, and resume edits here.
              </Typography>
            </Stack>
          )}
        </Card>
      </Grid>
    </Grid>
  );
}

function Panel({
  icon: Icon,
  title,
  items,
}: {
  icon: React.ComponentType<{ fontSize?: "small" | "medium" }>;
  title: string;
  items: string[];
}) {
  return (
    <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
        <Icon fontSize="small" />
        <Typography variant="subtitle2" fontWeight={700}>
          {title}
        </Typography>
      </Stack>
      <Stack spacing={1} component="ul" sx={{ m: 0, pl: 2.5 }}>
        {items.map((item) => (
          <Typography key={item} component="li" variant="body2" color="text.secondary">
            {item}
          </Typography>
        ))}
      </Stack>
    </Paper>
  );
}


function TailorPanel({ result }: { result: TailorResult }) {
  const [copied, setCopied] = useState(false);

  async function copyBullets() {
    await navigator.clipboard.writeText(result.bullets.map((bullet) => `- ${bullet.text}`).join("\n"));
    setCopied(true);
  }

  return (
    <Paper variant="outlined" sx={{ p: 2, bgcolor: "grey.50" }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <FactCheckIcon fontSize="small" />
          <Typography variant="subtitle2" fontWeight={700}>
            Tailored resume bullets
          </Typography>
        </Stack>
        {result.bullets.length > 0 && (
          <Button size="small" startIcon={<ContentCopyIcon fontSize="small" />} onClick={copyBullets}>
            {copied ? "Copied" : "Copy"}
          </Button>
        )}
      </Stack>
      <Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 1.5 }}>
        {result.source === "extractive"
          ? "Your own resume lines, ranked for this job. Nothing is rewritten or added."
          : "Rewritten for this job, then checked against the resume line each one came from."}
      </Typography>

      {result.bullets.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          None of your resume lines match this job yet.
        </Typography>
      ) : (
        <Stack spacing={1.5} component="ul" sx={{ m: 0, pl: 2.5 }}>
          {result.bullets.map((bullet, index) => (
            <Box component="li" key={index}>
              <Typography variant="body2">{bullet.text}</Typography>
              <Typography variant="caption" color="text.secondary">
                {`Based on: "${bullet.evidence}"`}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}

      {result.rejected.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" fontWeight={700} component="p" sx={{ mb: 0.5 }}>
            Left out - not supported by your resume
          </Typography>
          <Stack spacing={0.75} component="ul" sx={{ m: 0, pl: 2.5 }}>
            {result.rejected.map((item, index) => (
              <Typography key={index} component="li" variant="caption" color="text.secondary">
                {`"${item.text}" - ${item.reason}`}
              </Typography>
            ))}
          </Stack>
        </Box>
      )}

      {result.missing_keywords.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" fontWeight={700} component="p" sx={{ mb: 0.75 }}>
            The job asks for these; your resume doesn&apos;t show them
          </Typography>
          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
            {result.missing_keywords.map((keyword) => (
              <Chip key={keyword} label={keyword} size="small" variant="outlined" />
            ))}
          </Stack>
        </Box>
      )}
    </Paper>
  );
}
