import { Fragment } from "react";

/** Turns `*word*` in a heading into <em>word</em> (gold italic), leaving the rest as text. */
export function Emphasis({ text }: { text: string }) {
  return text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>));
}
