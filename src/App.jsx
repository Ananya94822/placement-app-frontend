import { useState } from "react";
import { FileText, Sparkles } from "lucide-react";
import "./index.css";
import ResumeBuilderForm from "./components/ResumeBuilderForm";
import ResumeAgentPanel from "./components/ResumeAgentPanel";

const VIEWS = {
  build: {
    label: "Build a resume",
    icon: FileText,
    eyebrow: "Start from scratch",
    title: "Build your resume",
    subtitle: "Describe what you know, and we will turn it into a polished, ATS-friendly draft you can download in seconds.",
    component: ResumeBuilderForm,
  },
  improve: {
    label: "Improve for a job",
    icon: Sparkles,
    eyebrow: "Match a role",
    title: "Tailor to a job",
    subtitle: "Upload your resume, paste a job description, and get a real ATS score plus a version rewritten to fit.",
    component: ResumeAgentPanel,
  },
};

function App() {
  const [activeView, setActiveView] = useState("build");
  const view = VIEWS[activeView];
  const ActiveComponent = view.component;

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand-row">
          <div className="sidebar-brand-mark">R</div>
          <div>
            <div className="sidebar-brand-word">Resume, prepared.</div>
            <div className="sidebar-brand-sub">Placement Toolkit</div>
          </div>
        </div>

        {Object.entries(VIEWS).map(([key, v]) => {
          const Icon = v.icon;
          return (
            <button
              key={key}
              className={`sidebar-nav-item ${activeView === key ? "active" : ""}`}
              onClick={() => setActiveView(key)}
            >
              <Icon size={16} strokeWidth={2} />
              {v.label}
            </button>
          );
        })}

        <div className="sidebar-footer-note">
          Powered by AI. Always review generated content before submitting an application.
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="page-header">
          <span className="page-eyebrow">{view.eyebrow}</span>
          <h1 className="page-title">{view.title}</h1>
          <p className="page-subtitle">{view.subtitle}</p>
        </div>

        <div className="surface">
          <ActiveComponent />
        </div>
      </main>
    </div>
  );
}

export default App;
