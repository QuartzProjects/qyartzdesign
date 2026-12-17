import { processStages } from "@/lib/content";

/**
 * The five stages of a project, in a row from the desktop layout up. `paper` is for the
 * cream band (CreamBand), `dark` for the page colour.
 */
export function ProcessSteps({ tone = "dark", headingLevel = 3 }: { tone?: "paper" | "dark"; headingLevel?: 3 | 4 }) {
  const Heading = `h${headingLevel}` as const;
  return (
    <ol className={`process-steps process-steps--${tone}`}>
      {processStages.map((stage) => (
        <li key={stage.numeral} className="process-steps__step">
          <span className="numeral process-steps__numeral" aria-hidden="true">
            {stage.numeral}
          </span>
          <Heading className="process-steps__title">{stage.title}</Heading>
          <p className="process-steps__text">{stage.text}</p>
        </li>
      ))}
    </ol>
  );
}
