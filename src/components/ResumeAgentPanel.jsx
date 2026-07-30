import { useState } from "react";
import ScoreSeal from "./ScoreSeal";
import TemplatePicker from "./TemplatePicker";

const API_BASE = import.meta.env.VITE_RESUME_AGENT_URL || "http://localhost:8000";

export default function ResumeAgentPanel() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [resumeJson, setResumeJson] = useState(null);
  const [jdAnalysis, setJdAnalysis] = useState(null);
  const [atsResult, setAtsResult] = useState(null);
  const [gapReport, setGapReport] = useState("");
  const [tailoredResume, setTailoredResume] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState("classic");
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
        body: JSON.stringify({ resume_json: tailoredResume, template_id: selectedTemplate }),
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
    <div>
      {error && <div className="error-banner">{error}</div>}

      <div className="step">
        <span className="step-eyebrow">Step 01</span>
        <h3 className="step-heading">Upload your resume</h3>
        <div className="file-input-wrap">
          <input type="file" accept=".pdf,.docx,.txt" onChange={(e) => setResumeFile(e.target.files[0])} />
        </div>
        <button className="btn btn-primary" onClick={handleParseResume} disabled={!resumeFile || loading === "parsing"}>
          {loading === "parsing" ? "Parsing..." : "Parse resume"}
        </button>
        {resumeJson && (
          <p className="step-help" style={{ marginTop: 10 }}>
            Found {resumeJson.skills?.length || 0} skills and {resumeJson.experience?.length || 0} experience entries.
          </p>
        )}
      </div>

      <div className="step">
        <span className="step-eyebrow">Step 02</span>
        <h3 className="step-heading">Paste the job description</h3>
        <textarea className="field-textarea" rows={6} value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the full job description here..." />
        <button className="btn btn-primary" onClick={handleAnalyzeJD} disabled={!jobDescription || loading === "analyzing-jd"}>
          {loading === "analyzing-jd" ? "Analyzing..." : "Analyze job description"}
        </button>
        {jdAnalysis && (
          <div className="result-card">
            <p><strong>Role:</strong> {jdAnalysis.role_title}</p>
            <p><strong>Required skills:</strong> {jdAnalysis.required_skills?.join(", ")}</p>
          </div>
        )}
      </div>

      {resumeJson && jdAnalysis && (
        <div className="step">
          <span className="step-eyebrow">Step 03</span>
          <h3 className="step-heading">Check fit and close gaps</h3>
          <button className="btn btn-ghost" onClick={handleAtsScore} disabled={loading === "scoring"}>
            {loading === "scoring" ? "Scoring..." : "Get ATS score"}
          </button>
          <button className="btn btn-ghost" onClick={handleGapAnalysis} disabled={loading === "gap"}>
            {loading === "gap" ? "Analyzing..." : "Find skill gaps"}
          </button>
          <button className="btn btn-brass" onClick={handleTailorResume} disabled={loading === "tailoring"}>
            {loading === "tailoring" ? "Tailoring..." : "Tailor to this job"}
          </button>

          {atsResult && (
            <div className="result-card">
              <div className="score-seal-row">
                <ScoreSeal score={atsResult.overall_score} />
                <div>
                  <span className="score-seal-label">ATS COMPATIBILITY SCORE</span>
                </div>
              </div>
              <div>
                {atsResult.matched_keywords?.map((k) => (
                  <span key={k} className="keyword-chip matched">{k}</span>
                ))}
                {atsResult.missing_keywords?.map((k) => (
                  <span key={k} className="keyword-chip missing">{k}</span>
                ))}
              </div>
            </div>
          )}

          {gapReport && (
            <div className="result-card">
              <p className="report-text">{gapReport}</p>
            </div>
          )}

          {tailoredResume && (
            <div className="result-card">
              <h4>Tailored resume</h4>
              <TemplatePicker selectedTemplate={selectedTemplate} onSelect={setSelectedTemplate} />
              <button className="btn btn-brass" onClick={handleDownloadTailoredPdf} disabled={loading === "downloading"}>
                {loading === "downloading" ? "Preparing PDF..." : "Download as PDF"}
              </button>
              <p style={{ marginTop: 12 }}>{tailoredResume.summary}</p>
              <p><strong>Reordered skills:</strong> {tailoredResume.skills?.join(", ")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
