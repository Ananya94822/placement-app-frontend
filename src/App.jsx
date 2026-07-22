import ResumeAgentPanel from "./components/ResumeAgentPanel";
import ResumeBuilderForm from "./components/ResumeBuilderForm";

function App() {
  return (
    <div>
      <ResumeBuilderForm />
      <hr style={{ margin: "40px 0" }} />
      <ResumeAgentPanel />
    </div>
  );
}

export default App;
