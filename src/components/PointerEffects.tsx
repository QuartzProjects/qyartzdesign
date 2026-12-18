"use client";

import { useEffect, useRef } from "react";

/*
 * Touches for a mouse or trackpad, and only for visitors who haven't asked for less motion
 * (phones, tablets and reduced motion get none of this, and lose nothing by it):
 *
 * - A cursor: a small dot on the pointer and a hairline ring that follows a moment behind.
 *   Over links and buttons the ring grows and takes a gold tint; over a project picture
 *   ([data-cursor="View"]) it becomes a frosted disc with the word; over a text field it
 *   steps aside for the browser's own caret. A press squeezes the ring.
 * - A faint gold glow that drifts after the pointer across open page (styled .sheen).
 * - A small pull on the main calls to action ([data-magnetic]) when the pointer comes near.
 * - A glow along card borders nearest the pointer ([data-spotlight] around the cards).
 *
 * The pieces are drawn by CSS (pointer.css) from the state set here. Every frame only
 * moves things (transform and translate); nothing here changes layout.
 */

const FINE = "(hover: hover) and (pointer: fine)";
const CALM = "(prefers-reduced-motion: reduce)";

/** Where the browser's own cursor is better: typing, and native dropdowns. */
const TEXT =
  "input:not([type='checkbox'], [type='radio'], [type='submit'], [type='button'], [type='reset']), textarea, select, [contenteditable='true']";
const INTERACTIVE = "a[href], button:not([disabled]), [role='button'], summary, label, .chip";

/** The ring trails the pointer by this share of the gap each frame; the glow drifts slower. */
const RING_LERP = 0.14;
const SHEEN_LERP = 0.06;

/** The pull on [data-magnetic]: how near the pointer must come, and the most it moves. */
const MAGNET_REACH = 20;
const MAGNET_X = 5;
const MAGNET_Y = 4;

function start(root: HTMLElement, sheen: HTMLElement) {
  const html = document.documentElement;
  const dot = root.querySelector<HTMLElement>(".cursor__dot")!;
  const ring = root.querySelector<HTMLElement>(".cursor__ring")!;
  const label = root.querySelector<HTMLElement>(".cursor__label")!;

  let x = 0;
  let y = 0;
  let ringX = 0;
  let ringY = 0;
  let sheenX = 0;
  let sheenY = 0;
  let frame = 0;
  let seen = false;

  /*
   * The lightbox is a modal <dialog>, drawn in the top layer above everything else. The
   * cursor is a popover so it can join the top layer too, and is shown again whenever a
   * dialog opens so it lands above it. Without popovers, the browser's cursor comes back
   * while a dialog is open.
   */
  const canRaise = typeof root.showPopover === "function";
  const raise = () => {
    if (!canRaise) return;
    try {
      if (root.matches(":popover-open")) root.hidePopover();
      root.showPopover();
    } catch {
      // Not connected, or already being shown: the next dialog change tries again.
    }
  };
  const anyDialogOpen = () => !!document.querySelector("dialog[open]");
  const syncDialogs = () => {
    if (canRaise) {
      if (anyDialogOpen()) raise();
    } else {
      html.classList.toggle("has-cursor", seen && !anyDialogOpen());
    }
  };
  const dialogs = new MutationObserver((records) => {
    if (records.some((r) => r.target instanceof HTMLDialogElement)) syncDialogs();
  });
  dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
  raise();
  html.classList.add("has-pointer-fx");

  const pulled = new Map<HTMLElement, [number, number]>();
  const magnets = () => {
    for (const el of document.querySelectorAll<HTMLElement>("[data-magnetic]")) {
      const [px, py] = pulled.get(el) ?? [0, 0];
      const r = el.getBoundingClientRect();
      // Measure from where the element sits unpulled, so the pull doesn't feed on itself.
      const dx = (x - (r.left - px + r.width / 2)) / (r.width / 2 + MAGNET_REACH);
      const dy = (y - (r.top - py + r.height / 2)) / (r.height / 2 + MAGNET_REACH);
      const near = Math.abs(dx) <= 1 && Math.abs(dy) <= 1;
      const tx = near ? Math.round(dx * MAGNET_X * 10) / 10 : 0;
      const ty = near ? Math.round(dy * MAGNET_Y * 10) / 10 : 0;
      if (tx === px && ty === py) continue;
      el.style.translate = near ? `${tx}px ${ty}px` : "";
      pulled.set(el, [tx, ty]);
    }
  };

  const tick = () => {
    ringX += (x - ringX) * RING_LERP;
    ringY += (y - ringY) * RING_LERP;
    sheenX += (x - sheenX) * SHEEN_LERP;
    sheenY += (y - sheenY) * SHEEN_LERP;
    ring.style.translate = `${ringX}px ${ringY}px`;
    sheen.style.translate = `${sheenX}px ${sheenY}px`;
    const settling = Math.abs(x - ringX) + Math.abs(y - ringY) + Math.abs(x - sheenX) + Math.abs(y - sheenY) > 0.5;
    frame = settling ? requestAnimationFrame(tick) : 0;
  };

  const spotlight = (target: Element) => {
    const group = target.closest("[data-spotlight]");
    if (!group) return;
    for (const card of group.children) {
      const r = card.getBoundingClientRect();
      (card as HTMLElement).style.setProperty("--mx", `${x - r.left}px`);
      (card as HTMLElement).style.setProperty("--my", `${y - r.top}px`);
    }
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    x = event.clientX;
    y = event.clientY;
    if (!seen) {
      seen = true;
      ringX = sheenX = x;
      ringY = sheenY = y;
      if (canRaise || !anyDialogOpen()) html.classList.add("has-cursor");
    }
    root.dataset.visible = "true";
    // translate, not transform: the dot's own scale (over links) must not scale its position.
    dot.style.translate = `${x}px ${y}px`;
    magnets();
    if (event.target instanceof Element) spotlight(event.target);
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const onOver = (event: PointerEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const media = target.closest<HTMLElement>("[data-cursor]");
    let state = "default";
    if (target.closest(TEXT)) state = "text";
    else if (media) state = "view";
    else if (target.closest(INTERACTIVE)) state = "link";
    if (state === "view") label.textContent = media!.dataset.cursor || "View";
    root.dataset.state = state;
  };

  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== "touch") root.dataset.pressed = "true";
  };
  const onUp = () => delete root.dataset.pressed;
  const onOut = (event: PointerEvent) => {
    // Leaving the window: nothing to point at.
    if (!event.relatedTarget) root.dataset.visible = "false";
  };
  const onBlur = () => (root.dataset.visible = "false");

  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerover", onOver, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  document.addEventListener("pointerout", onOut, { passive: true });
  window.addEventListener("blur", onBlur);

  return () => {
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerover", onOver);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    document.removeEventListener("pointerout", onOut);
    window.removeEventListener("blur", onBlur);
    dialogs.disconnect();
    cancelAnimationFrame(frame);
    for (const el of pulled.keys()) el.style.translate = "";
    html.classList.remove("has-cursor", "has-pointer-fx");
    if (canRaise && root.matches(":popover-open")) root.hidePopover();
    root.dataset.visible = "false";
  };
}

export function PointerEffects() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const sheen = sheenRef.current;
    if (!root || !sheen) return;
    const fine = window.matchMedia(FINE);
    const calm = window.matchMedia(CALM);
    let stop: (() => void) | null = null;
    const update = () => {
      const wanted = fine.matches && !calm.matches;
      if (wanted && !stop) stop = start(root, sheen);
      if (!wanted && stop) {
        stop();
        stop = null;
      }
    };
    update();
    fine.addEventListener("change", update);
    calm.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      calm.removeEventListener("change", update);
      stop?.();
    };
  }, []);

  return (
    <>
      <div ref={sheenRef} className="sheen" aria-hidden="true" />
      <div ref={rootRef} className="cursor" popover="manual" aria-hidden="true" data-state="default" data-visible="false">
        <span className="cursor__ring">
          <span className="cursor__circle">
            <span className="cursor__label" />
          </span>
        </span>
        <span className="cursor__dot" />
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  );
}
