import { useState } from "react";
import { Wand2, Download, Loader2 } from "lucide-react";
import TemplatePicker from "./TemplatePicker";

const API_BASE = import.meta.env.VITE_RESUME_AGENT_URL || "http://localhost:8000";

export default function ResumeBuilderForm() {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", linkedin: "", github: "",
    education: "", skills: "", projects: "", target_role: "",
  });
  const [result, setResult] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState("classic");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleDownloadPdf() {
    setDownloading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/resume/download-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume_json: result, template_id: selectedTemplate }),
      });
      if (!res.ok) throw new Error("Could not generate PDF");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(result.name || "resume").replace(/\s+/g, "_")}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/resume/build`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || `Request failed: ${res.status}`);
      }
      setResult(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fade-in">
      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit}>
        <label className="field-label">Full name</label>
        <input className="field-input" required value={form.name}
          onChange={(e) => updateField("name", e.target.value)} />

        <label className="field-label">Email</label>
        <input className="field-input" type="email" required value={form.email}
          onChange={(e) => updateField("email", e.target.value)} />

        <label className="field-label">Phone (optional)</label>
        <input className="field-input" value={form.phone}
          onChange={(e) => updateField("phone", e.target.value)} />

        <label className="field-label">LinkedIn URL (optional)</label>
        <input className="field-input" value={form.linkedin}
          onChange={(e) => updateField("linkedin", e.target.value)} />

        <label className="field-label">GitHub URL (optional)</label>
        <input className="field-input" value={form.github}
          onChange={(e) => updateField("github", e.target.value)} />

        <label className="field-label">Education</label>
        <textarea className="field-textarea" rows={2} required value={form.education}
          placeholder="e.g. B.E. Computer Science, XYZ College, graduating 2027, CGPA 8.2"
          onChange={(e) => updateField("education", e.target.value)} />

        <label className="field-label">Skills</label>
        <textarea className="field-textarea" rows={2} required value={form.skills}
          placeholder="e.g. Python, SQL, Git, React, basic knowledge of Docker"
          onChange={(e) => updateField("skills", e.target.value)} />

        <label className="field-label">Projects, internships, or coursework</label>
        <textarea className="field-textarea" rows={5} required value={form.projects}
          placeholder="Describe what you built or did, even briefly."
          onChange={(e) => updateField("projects", e.target.value)} />

        <label className="field-label">Target role (optional, but helps a lot)</label>
        <input className="field-input" value={form.target_role}
          placeholder="e.g. Backend Engineer Intern"
          onChange={(e) => updateField("target_role", e.target.value)} />

        <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
          {loading ? <Loader2 size={17} className="spin" /> : <Wand2 size={17} />}
          {loading ? "Building your resume..." : "Build my resume"}
        </button>
      </form>

      {result && (
        <div className="result-card fade-in" style={{ marginTop: 28 }}>
          <h4>Your generated resume</h4>
          <p className="step-help">Choose a template, then download.</p>
          <TemplatePicker selectedTemplate={selectedTemplate} onSelect={setSelectedTemplate} />
          <button className="btn btn-brass" onClick={handleDownloadPdf} disabled={downloading}>
            {downloading ? <Loader2 size={16} className="spin" /> : <Download size={16} />}
            {downloading ? "Preparing PDF..." : "Download as PDF"}
          </button>

          <p style={{ marginTop: 18 }}><strong>{result.name}</strong> - {result.email} {result.phone && `- ${result.phone}`}</p>
          <p>{result.summary}</p>

          <h4>Skills</h4>
          <p>{result.skills?.join(", ")}</p>

          <h4>Education</h4>
          {result.education?.map((ed, i) => (
            <p key={i}>{ed.degree}, {ed.institution} ({ed.year}) {ed.cgpa_or_percentage}</p>
          ))}

          <h4>Projects</h4>
          {result.projects?.map((p, i) => (
            <div key={i}>
              <p><strong>{p.name}</strong> - {p.description}</p>
              <ul>{p.bullets?.map((b, j) => <li key={j}>{b}</li>)}</ul>
            </div>
          ))}

          {result.inferred_bullets?.length > 0 && (
            <div className="note-banner">
              <strong>A few details were added automatically</strong> - please review before using this resume:
              <ul style={{ margin: "8px 0 0" }}>
                {result.inferred_bullets.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
