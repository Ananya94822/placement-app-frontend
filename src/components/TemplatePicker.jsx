import { useState, useEffect } from "react";

const API_BASE = import.meta.env.VITE_RESUME_AGENT_URL || "http://localhost:8000";

export default function TemplatePicker({ selectedTemplate, onSelect }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/resume/templates`)
      .then((res) => res.json())
      .then((data) => {
        setTemplates(data.templates || []);
        if (!selectedTemplate && data.templates?.length) {
          onSelect(data.templates[0].id);
        }
      })
      .catch(() => setTemplates([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <p className="step-help">Loading templates...</p>;
  if (!templates.length) return null;

  return (
    <div className="template-grid">
      {templates.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`template-card ${selectedTemplate === t.id ? "template-card-selected" : ""}`}
          onClick={() => onSelect(t.id)}
        >
          <span className="template-swatch" style={{ background: t.accent }} />
          <span className="template-name">{t.name}</span>
          <span className="template-desc">{t.description}</span>
        </button>
      ))}
    </div>
  );
}
