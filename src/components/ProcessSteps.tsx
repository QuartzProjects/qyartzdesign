import { processStages } from "@/lib/content";

type Item = { numeral: string; title: string; text: string };

/**
 * The five stages of a project, in a row from the desktop layout up. `paper` is for the
 * cream band (CreamBand), `dark` for the page colour. The Studio page's values use the
 * same numbered row, unordered and three across.
 */
export function ProcessSteps({
  tone = "dark",
  headingLevel = 3,
  items = processStages,
  ordered = true,
}: {
  tone?: "paper" | "dark";
  headingLevel?: 3 | 4;
  items?: Item[];
  ordered?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  const List = ordered ? "ol" : "ul";
  return (
    <List className={`process-steps process-steps--${tone} process-steps--${items.length}`}>
      {items.map((stage) => (
        <li key={stage.numeral} className="process-steps__step">
          <span className="numeral process-steps__numeral" aria-hidden="true">
            {stage.numeral}
          </span>
          <Heading className="process-steps__title">{stage.title}</Heading>
          <p className="process-steps__text">{stage.text}</p>
        </li>
      ))}
    </List>
  );
}
