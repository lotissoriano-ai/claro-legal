import { customerPortalCopy } from "@/modules/m4-locale/copy/customerPortal";
import { languageOf } from "@/lib/locale";

export function CaseGuide({ audience, locale }: { audience: "client" | "firm"; locale: string }) {
  const guide = customerPortalCopy(languageOf(locale)).guide;
  const steps = audience === "client" ? guide.steps : guide.firmSteps;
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