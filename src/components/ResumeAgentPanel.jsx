import { useState } from "react";

const API_BASE = import.meta.env.VITE_RESUME_AGENT_URL || "http://localhost:8000";

export default function ResumeAgentPanel() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [resumeJson, setResumeJson] = useState(null);
  const [jdAnalysis, setJdAnalysis] = useState(null);
  const [atsResult, setAtsResult] = useState(null);
  const [gapReport, setGapReport] = useState("");
  const [tailoredResume, setTailoredResume] = useState(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");

  async function callApi(path, options) {
    const res = await fetch(`${API_BASE}${path}`, options);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.detail || `Request failed: ${res.status}`);
    }
    return res.json();
  }

  async function handleParseResume() {
    if (!resumeFile) return;
    setLoading("parsing");
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", resumeFile);
      const data = await callApi("/api/resume/parse", { method: "POST", body: formData });
      setResumeJson(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading("");
    }
  }

  async function handleAnalyzeJD() {
    setLoading("analyzing-jd");
    setError("");
    try {
      const data = await callApi("/api/jd/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_description: jobDescription }),
      });
      setJdAnalysis(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading("");
    }
  }

  async function handleAtsScore() {
    setLoading("scoring");
    setError("");
    try {
      const data = await callApi("/api/resume/ats-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume_json: resumeJson, jd_analysis: jdAnalysis }),
      });
      setAtsResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading("");
    }
  }

  async function handleGapAnalysis() {
    setLoading("gap");
    setError("");
    try {
      const data = await callApi("/api/resume/gap-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume_json: resumeJson, jd_analysis: jdAnalysis }),
      });
      setGapReport(data.report);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading("");
    }
  }

  async function handleTailorResume() {
    setLoading("tailoring");
    setError("");
    try {
      const data = await callApi("/api/resume/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume_json: resumeJson, jd_analysis: jdAnalysis }),
      });
      setTailoredResume(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading("");
    }
  }

  async function handleDownloadTailoredPdf() {
    setLoading("downloading");
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/resume/download-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume_json: tailoredResume }),
      });
      if (!res.ok) throw new Error("Could not generate PDF");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(tailoredResume.name || "resume").replace(/\s+/g, "_")}_Tailored_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading("");
    }
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", fontFamily: "sans-serif" }}>
      <h2>AI resume assistant</h2>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <section>
        <h3>1. Upload your resume</h3>
        <input type="file" accept=".pdf,.docx,.txt" onChange={(e) => setResumeFile(e.target.files[0])} />
        <button onClick={handleParseResume} disabled={!resumeFile || loading === "parsing"}>
          {loading === "parsing" ? "Parsing..." : "Parse resume"}
        </button>
        {resumeJson && <p>Parsed {resumeJson.skills?.length || 0} skills, {resumeJson.experience?.length || 0} experience entries.</p>}
      </section>

      <section>
        <h3>2. Paste the job description</h3>
        <textarea rows={6} style={{ width: "100%" }} value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the JD here..." />
        <button onClick={handleAnalyzeJD} disabled={!jobDescription || loading === "analyzing-jd"}>
          {loading === "analyzing-jd" ? "Analyzing..." : "Analyze job description"}
        </button>
        {jdAnalysis && (
          <div>
            <p><strong>Role:</strong> {jdAnalysis.role_title}</p>
            <p><strong>Required skills:</strong> {jdAnalysis.required_skills?.join(", ")}</p>
          </div>
        )}
      </section>

      {resumeJson && jdAnalysis && (
        <section>
          <h3>3. Check fit and close gaps</h3>
          <button onClick={handleAtsScore} disabled={loading === "scoring"}>
            {loading === "scoring" ? "Scoring..." : "Get ATS score"}
          </button>
          <button onClick={handleGapAnalysis} disabled={loading === "gap"}>
            {loading === "gap" ? "Analyzing..." : "Find skill gaps + resources"}
          </button>
          <button onClick={handleTailorResume} disabled={loading === "tailoring"}>
            {loading === "tailoring" ? "Tailoring..." : "Tailor my resume to this job"}
          </button>

          {atsResult && (
            <div>
              <p><strong>ATS score:</strong> {atsResult.overall_score}/100</p>
              <p><strong>Missing keywords:</strong> {atsResult.missing_keywords?.join(", ") || "none"}</p>
            </div>
          )}

          {gapReport && <pre style={{ whiteSpace: "pre-wrap" }}>{gapReport}</pre>}

          {tailoredResume && (
            <div>
              <h4>Tailored resume (summary)</h4>
              <button onClick={handleDownloadTailoredPdf} disabled={loading === "downloading"} style={{ marginBottom: 8 }}>
                {loading === "downloading" ? "Preparing PDF..." : "Download as PDF"}
              </button>
              <p>{tailoredResume.summary}</p>
              <p><strong>Reordered skills:</strong> {tailoredResume.skills?.join(", ")}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
