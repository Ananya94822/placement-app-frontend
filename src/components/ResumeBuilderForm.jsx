import { useState } from "react";

const API_BASE = import.meta.env.VITE_RESUME_AGENT_URL || "http://localhost:8000";

export default function ResumeBuilderForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    linkedin: "",
    github: "",
    education: "",
    skills: "",
    projects: "",
    target_role: "",
  });
  const [result, setResult] = useState(null);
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
        body: JSON.stringify({ resume_json: result }),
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
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = { width: "100%", padding: 8, marginTop: 4, marginBottom: 12 };
  const labelStyle = { fontWeight: 600, display: "block" };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", fontFamily: "sans-serif" }}>
      <h2>Build your resume from scratch</h2>
      <p>No resume yet? Fill in what you know — we will turn it into a polished, ATS-friendly resume.</p>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <label style={labelStyle}>Full name</label>
        <input style={inputStyle} required value={form.name}
          onChange={(e) => updateField("name", e.target.value)} />

        <label style={labelStyle}>Email</label>
        <input style={inputStyle} type="email" required value={form.email}
          onChange={(e) => updateField("email", e.target.value)} />

        <label style={labelStyle}>Phone (optional)</label>
        <input style={inputStyle} value={form.phone}
          onChange={(e) => updateField("phone", e.target.value)} />

        <label style={labelStyle}>LinkedIn URL (optional)</label>
        <input style={inputStyle} value={form.linkedin}
          onChange={(e) => updateField("linkedin", e.target.value)} />

        <label style={labelStyle}>GitHub URL (optional)</label>
        <input style={inputStyle} value={form.github}
          onChange={(e) => updateField("github", e.target.value)} />

        <label style={labelStyle}>Education</label>
        <textarea style={inputStyle} rows={2} required value={form.education}
          placeholder="e.g. B.E. Computer Science, XYZ College, graduating 2027, CGPA 8.2"
          onChange={(e) => updateField("education", e.target.value)} />

        <label style={labelStyle}>Skills</label>
        <textarea style={inputStyle} rows={2} required value={form.skills}
          placeholder="e.g. Python, SQL, Git, React, basic knowledge of Docker"
          onChange={(e) => updateField("skills", e.target.value)} />

        <label style={labelStyle}>Projects / internships / coursework</label>
        <textarea style={inputStyle} rows={5} required value={form.projects}
          placeholder="Describe what you built or did, even briefly."
          onChange={(e) => updateField("projects", e.target.value)} />

        <label style={labelStyle}>Target role (optional, but helps a lot)</label>
        <input style={inputStyle} value={form.target_role}
          placeholder="e.g. Backend Engineer Intern"
          onChange={(e) => updateField("target_role", e.target.value)} />

        <button type="submit" disabled={loading}>
          {loading ? "Building your resume..." : "Build my resume"}
        </button>
      </form>

      {result && (
        <div style={{ marginTop: 24, borderTop: "1px solid #ccc", paddingTop: 16 }}>
          <h3>Your generated resume</h3>
          <button onClick={handleDownloadPdf} disabled={downloading} style={{ marginBottom: 12 }}>
            {downloading ? "Preparing PDF..." : "Download as PDF"}
          </button>
          <p><strong>{result.name}</strong> — {result.email} {result.phone && `· ${result.phone}`}</p>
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
              <p><strong>{p.name}</strong> — {p.description}</p>
              <ul>{p.bullets?.map((b, j) => <li key={j}>{b}</li>)}</ul>
            </div>
          ))}

          {result.inferred_bullets?.length > 0 && (
            <div style={{ background: "#fff8e1", padding: 12, borderRadius: 6, marginTop: 12 }}>
              <strong>Note:</strong> A few reasonable details were added automatically —
              please review these before using your resume:
              <ul>{result.inferred_bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
