import { useState } from "react";
import { Upload, Search, Target, ListChecks, Wand2, Download, Loader2, MessageCircleQuestion } from "lucide-react";
import ScoreSeal from "./ScoreSeal";
import TemplatePicker from "./TemplatePicker";

const API_BASE = import.meta.env.VITE_RESUME_AGENT_URL || "http://localhost:8000";

export default function ResumeAgentPanel() {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [resumeJson, setResumeJson] = useState(null);
  const [jdAnalysis, setJdAnalysis] = useState(null);
  const [atsResult, setAtsResult] = useState(null);
  const [gapReport, setGapReport] = useState(null);
  const [tailoredResume, setTailoredResume] = useState(null);
  const [interviewPrep, setInterviewPrep] = useState(null);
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
      setGapReport(data);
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

  async function handleInterviewPrep() {
    setLoading("interview");
    setError("");
    try {
      const data = await callApi("/api/interview/prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume_json: resumeJson, jd_analysis: jdAnalysis }),
      });
      setInterviewPrep(data);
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
    <div className="fade-in">
      {error && <div className="error-banner">{error}</div>}

      <div className="step">
        <div className="step-badge-row">
          <span className="step-badge">1</span>
          <h3 className="step-heading">Upload your resume</h3>
        </div>
        <label className="file-drop">
          <Upload size={18} />
          <span>{resumeFile ? resumeFile.name : "Click to choose a file (PDF, DOCX, TXT)"}</span>
          <input type="file" accept=".pdf,.docx,.txt" onChange={(e) => setResumeFile(e.target.files[0])} hidden />
        </label>
        <button className="btn btn-primary" onClick={handleParseResume} disabled={!resumeFile || loading === "parsing"}>
          {loading === "parsing" ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
          {loading === "parsing" ? "Parsing..." : "Parse resume"}
        </button>
        {resumeJson && (
          <p className="step-help success-note" style={{ marginTop: 10 }}>
            Found {resumeJson.skills?.length || 0} skills and {resumeJson.experience?.length || 0} experience entries.
          </p>
        )}
      </div>

      <div className="step">
        <div className="step-badge-row">
          <span className="step-badge">2</span>
          <h3 className="step-heading">Paste the job description</h3>
        </div>
        <textarea className="field-textarea" rows={6} value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the full job description here..." />
        <button className="btn btn-primary" onClick={handleAnalyzeJD} disabled={!jobDescription || loading === "analyzing-jd"}>
          {loading === "analyzing-jd" ? <Loader2 size={16} className="spin" /> : <Target size={16} />}
          {loading === "analyzing-jd" ? "Analyzing..." : "Analyze job description"}
        </button>
        {jdAnalysis && (
          <div className="result-card fade-in">
            <p><strong>Role:</strong> {jdAnalysis.role_title}</p>
            <p><strong>Required skills:</strong> {jdAnalysis.required_skills?.join(", ")}</p>
          </div>
        )}
      </div>

      {resumeJson && jdAnalysis && (
        <div className="step fade-in">
          <div className="step-badge-row">
            <span className="step-badge">3</span>
            <h3 className="step-heading">Check fit and close gaps</h3>
          </div>
          <button className="btn btn-ghost" onClick={handleAtsScore} disabled={loading === "scoring"}>
            {loading === "scoring" ? <Loader2 size={16} className="spin" /> : <Target size={16} />}
            {loading === "scoring" ? "Scoring..." : "Get ATS score"}
          </button>
          <button className="btn btn-ghost" onClick={handleGapAnalysis} disabled={loading === "gap"}>
            {loading === "gap" ? <Loader2 size={16} className="spin" /> : <ListChecks size={16} />}
            {loading === "gap" ? "Analyzing..." : "Find skill gaps"}
          </button>
          <button className="btn btn-brass" onClick={handleTailorResume} disabled={loading === "tailoring"}>
            {loading === "tailoring" ? <Loader2 size={16} className="spin" /> : <Wand2 size={16} />}
            {loading === "tailoring" ? "Tailoring..." : "Tailor to this job"}
          </button>
          <button className="btn btn-ghost" onClick={handleInterviewPrep} disabled={loading === "interview"}>
            {loading === "interview" ? <Loader2 size={16} className="spin" /> : <MessageCircleQuestion size={16} />}
            {loading === "interview" ? "Preparing..." : "Interview prep"}
          </button>

          {atsResult && (
            <div className="result-card fade-in">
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
            <div className="result-card fade-in">
              <h4>Skill gaps for this role</h4>
              {gapReport.gaps?.length === 0 ? (
                <p className="success-note">You already meet every required and preferred skill for this role.</p>
              ) : (
                gapReport.gaps?.map((gap, i) => (
                  <div key={i} className="gap-item">
                    <div className="gap-item-top">
                      <span className="gap-skill-name">{gap.skill}</span>
                      <span className={`gap-type-badge gap-type-${gap.type}`}>{gap.type}</span>
                      {gapReport.priority_order?.includes(gap.skill) && (
                        <span className="gap-priority-badge">Priority</span>
                      )}
                    </div>
                    <p className="gap-why">{gap.why}</p>
                    {gap.resources?.length > 0 ? (
                      <div className="gap-resources">
                        {gap.resources.map((r, j) => (
                          <a key={j} href={r.url} target="_blank" rel="noreferrer" className="gap-resource-link">
                            {r.platform} - {r.title}
                            {r.certification && r.certification !== "No" && (
                              <span className="gap-cert-tag">Certificate available</span>
                            )}
                          </a>
                        ))}
                      </div>
                    ) : gap.resource_note ? (
                      <p className="gap-resource-note">{gap.resource_note}</p>
                    ) : null}
                  </div>
                ))
              )}
              {gapReport.encouragement && (
                <div className="note-banner" style={{ marginTop: 16 }}>{gapReport.encouragement}</div>
              )}
            </div>
          )}

          {interviewPrep && (
            <div className="result-card fade-in">
              <h4>Likely interview questions</h4>
              <p className="step-help">
                Confidence labels reflect how central each topic is to this role, not a literal
                statistical probability, since no verified data on real interviewer behavior exists.
              </p>
              {interviewPrep.questions?.map((q, i) => (
                <div key={i} className="interview-q">
                  <div className="interview-q-top">
                    <span className={`confidence-badge confidence-${q.confidence?.toLowerCase().replace(" ", "-")}`}>
                      {q.confidence}
                    </span>
                    <span className="interview-q-category">{q.category}</span>
                  </div>
                  <p className="interview-q-text">{q.question}</p>
                  {q.why && <p className="interview-q-why">{q.why}</p>}
                </div>
              ))}
              {interviewPrep.prep_tips?.length > 0 && (
                <div className="note-banner">
                  <strong>Prep tips</strong>
                  <ul style={{ margin: "8px 0 0" }}>
                    {interviewPrep.prep_tips.map((tip, i) => <li key={i}>{tip}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {tailoredResume && (
            <div className="result-card fade-in">
              <h4>Tailored resume</h4>
              <TemplatePicker selectedTemplate={selectedTemplate} onSelect={setSelectedTemplate} />
              <button className="btn btn-brass" onClick={handleDownloadTailoredPdf} disabled={loading === "downloading"}>
                {loading === "downloading" ? <Loader2 size={16} className="spin" /> : <Download size={16} />}
                {loading === "downloading" ? "Preparing PDF..." : "Download as PDF"}
              </button>
              <p style={{ marginTop: 14 }}>{tailoredResume.summary}</p>
              <p><strong>Reordered skills:</strong> {tailoredResume.skills?.join(", ")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
