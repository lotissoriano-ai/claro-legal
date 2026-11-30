export function CaseGuide({ audience }: { audience: "client" | "firm" }) {
  const steps = [
    {
      title: "Questionnaire",
      body:
        audience === "client"
          ? "Answer one question at a time. You can leave and come back; saved answers stay on the case."
          : "Open a client case and continue the questionnaire. Saved answers stay on that case.",
    },
    {
      title: "Review",
      body: "When the required answers are complete, the case is ready to review before any forms are prepared.",
    },
    {
      title: "Documents",
      body:
        audience === "client"
          ? "When your answers are complete, court forms will appear here for download. That step is not turned on in this environment yet."
          : "Court forms for the client will appear on this case when document generation is enabled.",
    },
  ];
  return (
    <ol className="portal-guide">
      {steps.map((step, index) => (
        <li key={step.title}>
          <span className="portal-guide-index">{index + 1}</span>
          <div>
            <p className="portal-guide-title">{step.title}</p>
            <p className="timeline-meta">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
