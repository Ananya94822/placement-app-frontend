import "./index.css";
import ResumeBuilderForm from "./components/ResumeBuilderForm";
import ResumeAgentPanel from "./components/ResumeAgentPanel";

function App() {
  return (
    <div className="app-shell">
      <h1 className="app-title">Resume, prepared.</h1>
      <p className="app-subtitle">
        Build, score, and tailor an ATS-ready resume for the roles you're applying to —
        in a few minutes, at no cost to you.
      </p>

      <ResumeBuilderForm />
      <hr className="divider" />
      <ResumeAgentPanel />
    </div>
  );
}

export default App;
