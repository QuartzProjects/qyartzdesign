"use client";

import { useEffect, useRef, useState } from "react";

const SHOWN_FOR = 1800;

/**
 * The studio's email address as a mailto link that also copies the address, for people
 * with no mail app set up. The mail app still opens where there is one. A small note at
 * the foot of the screen says so for a moment; screen readers hear it too.
 */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // No clipboard (or no permission): the link alone still works.
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), SHOWN_FOR);
  };

  return (
    <>
      <a href={`mailto:${email}`} onClick={onClick}>
        <span className="line-draw">{email}</span>
      </a>
      <span className="copy-toast" role="status" data-shown={copied}>
        {copied ? "Email address copied" : ""}
      </span>
    </>
  );
}
