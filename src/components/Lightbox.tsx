"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { flushSync } from "react-dom";

import { getProject, statusLabels, type ProjectImage } from "@/lib/projects";
import { site } from "@/lib/site";

/*
 * The project lightbox.
 *
 * Any link marked `data-lightbox="<slug>"` (the work tiles and project page
 * pictures) opens the project here, over the page, instead of navigating. The
 * link stays a real link to /work/<slug>, so it still works without
 * JavaScript, in a new tab and for search engines.
 *
 * While the box is open the address bar shows /work/<slug>, so it can be
 * shared, and the browser's Back button closes it.
 *
 * Opening and closing use the View Transitions API: the tile's picture grows
 * into place while the page dims, and shrinks back into the tile on the way
 * out. Browsers without it, and visitors who prefer reduced motion, get a
 * plain CSS animation (a short fade for reduced motion). The choreography is
 * in globals.css under "Lightbox".
 */

export type LightboxService = { key: string; href: string; title: string };

type Direction = "next" | "prev";
type Phase = "closed" | "opening" | "open" | "closing";
type Step = { slug: string; image: number };

type View = Step & {
  /** The projects the arrows move through: the tiles of the grid it was opened from. */
  sequence: string[];
  /** The project whose own page is underneath, if any (its page link is then hidden). */
  ownPage: string | null;
  /** Set when a picture changed without a view transition, to play the CSS entrance instead. */
  enter?: Direction;
};

const TRIGGER = "a[data-lightbox]";
const MEDIA = "[data-lightbox-media]";
const QUALITY = 85;

/**
 * Phones show the picture at full width. On desktop it shares the row with the
 * panel and arrows (about 600px), and tall pictures are limited by the height
 * left after the counter and thumbnails (about 200px).
 */
function stageSizes({ src }: ProjectImage): string {
  const ratio = src.width / src.height;
  const desktop =
    ratio >= 1.25 ? "calc(100vw - 600px)" : `calc(${(ratio * 100).toFixed(1)}vh - ${Math.round(ratio * 200)}px)`;
  return `(min-width: 900px) ${desktop}, 100vw`;
}

const warmed = new Map<string, { img: HTMLImageElement; ready: Promise<void> }>();

/** Fetches and decodes a picture at the size the box will show it, so it can appear without a flash. */
function warm(picture: ProjectImage): Promise<void> {
  const { src, srcSet, sizes } = getImageProps({
    src: picture.src,
    alt: "",
    sizes: stageSizes(picture),
    quality: QUALITY,
  }).props;
  const key = srcSet ?? src;
  let entry = warmed.get(key);
  if (!entry) {
    const img = new window.Image();
    if (sizes) img.sizes = sizes;
    if (srcSet) img.srcset = srcSet;
    img.src = src;
    entry = { img, ready: img.decode().catch(() => undefined) };
    warmed.set(key, entry);
  }
  return entry.ready;
}

function within(promise: Promise<unknown>, ms: number): Promise<unknown> {
  return Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]);
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canMorph() {
  return typeof document.startViewTransition === "function" && !reducedMotion();
}

function inView(el: Element) {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
}

let transitions = 0;

/** Runs a view transition with <html data-lb-motion> naming the move, so the CSS can choreograph it. */
function transition(motion: string, update: () => unknown): Promise<void> {
  const root = document.documentElement;
  const id = ++transitions;
  root.dataset.lbMotion = motion;
  const vt = document.startViewTransition(async () => {
    await update();
  });
  // A newer transition (a quick second key press) skips this one: the update still runs,
  // but `ready` rejects. That is expected, not an error.
  vt.ready.catch(() => undefined);
  return vt.finished
    .catch(() => undefined)
    .finally(() => {
      if (id === transitions) delete root.dataset.lbMotion;
    });
}

/** Plays the CSS entrance or exit (when view transitions are not used) and waits for it. */
async function play(dialog: HTMLDialogElement, motion: "enter" | "leave") {
  dialog.dataset.motion = motion;
  const running = dialog.getAnimations({ subtree: true });
  await within(Promise.allSettled(running.map((a) => a.finished)), 800);
  if (motion === "enter" && dialog.dataset.motion === motion) delete dialog.dataset.motion;
}

function triggersIn(scope: ParentNode, slug?: string): HTMLAnchorElement[] {
  const selector = slug ? `${TRIGGER}[data-lightbox="${CSS.escape(slug)}"]` : TRIGGER;
  return [...scope.querySelectorAll<HTMLAnchorElement>(selector)].filter((a) => a.getClientRects().length > 0);
}

/** The link a picture belongs to, preferring the grid the box was opened from. */
function findTrigger(slug: string, image: number, group: Element | null): HTMLAnchorElement | null {
  for (const scope of [group?.isConnected ? group : null, document]) {
    if (!scope) continue;
    const found = triggersIn(scope, slug);
    const match = found.find((a) => Number(a.dataset.lightboxImage ?? 0) === image) ?? found[0];
    if (match) return match;
  }
  return null;
}

function sequenceFor(slug: string, group: Element | null): string[] {
  const slugs = group ? triggersIn(group).map((a) => a.dataset.lightbox ?? "") : [];
  const unique = [...new Set(slugs)].filter((s) => getProject(s));
  return unique.includes(slug) ? unique : [slug];
}

/** Every picture of every project in the sequence, in order: what the arrows step through. */
function stepsOf(sequence: string[]): Step[] {
  return sequence.flatMap((slug) => getProject(slug)?.gallery.map((_, image) => ({ slug, image })) ?? []);
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function readEntry(): Step | null {
  const entry = (window.history.state as { lightbox?: Step } | null)?.lightbox;
  return entry && typeof entry.slug === "string" ? entry : null;
}

export function Lightbox({ services }: { services: LightboxService[] }) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View | null>(null);

  // What the handlers read. React state drives the markup; these drive the logic.
  const current = useRef<View | null>(null);
  const phase = useRef<Phase>("closed");
  const group = useRef<Element | null>(null);
  const before = useRef<{ title: string; focus: HTMLElement | null }>({ title: "", focus: null });
  const leaving = useRef(false);
  const drag = useRef<{ id: number; x: number; y: number; t: number; dx: number; axis: "x" | "y" | null } | null>(
    null,
  );
  const dragged = useRef(false);

  const commit = useCallback((next: View | null) => {
    current.current = next;
    flushSync(() => setView(next));
  }, []);

  /** Drops a swipe's offset at once (the transition carries the picture on from there). */
  const resetDrag = useCallback(() => {
    const figure = figureRef.current;
    drag.current = null;
    if (!figure?.style.transform) return;
    figure.style.transition = "none";
    figure.style.transform = "";
    requestAnimationFrame(() => {
      figure.style.transition = "";
    });
  }, []);

  const warmNeighbours = useCallback((at: View) => {
    const steps = stepsOf(at.sequence);
    const i = steps.findIndex((s) => s.slug === at.slug && s.image === at.image);
    for (const delta of [1, -1]) {
      const step = steps[(i + delta + steps.length) % steps.length];
      const picture = step && getProject(step.slug)?.gallery[step.image];
      if (picture) void warm(picture);
    }
  }, []);

  const open = useCallback(
    async (slug: string, image: number, trigger: HTMLElement | null, push: boolean) => {
      const dialog = dialogRef.current;
      const project = getProject(slug);
      if (!dialog || !project || phase.current !== "closed") return;
      phase.current = "opening";
      leaving.current = false;

      const index = Math.min(Math.max(image, 0), project.gallery.length - 1);
      group.current = trigger?.closest("[data-lightbox-group]") ?? null;
      before.current = { title: document.title, focus: trigger };
      const next: View = {
        sequence: sequenceFor(slug, group.current),
        slug,
        image: index,
        ownPage: document.querySelector<HTMLElement>("[data-project-page]")?.dataset.projectPage ?? null,
      };
      if (push) window.history.pushState({ lightbox: { slug, image: index } }, "", `/work/${slug}`);
      document.title = `${project.title} · ${site.name}`;

      // Keep the page from scrolling under the box without the layout shifting
      // where the scrollbar was.
      const root = document.documentElement;
      root.style.setProperty("--lb-gap", `${window.innerWidth - root.clientWidth}px`);
      // Closing hands focus back to the tile by hand, without scrolling; the
      // browser's own hand-back would scroll to whatever had focus before.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();

      const ready = warm(project.gallery[index]!);
      const present = () => {
        commit(next);
        if (!dialog.open) dialog.showModal();
        dialog.scrollTop = 0;
        closeRef.current?.focus();
      };

      if (canMorph()) {
        const media = trigger?.querySelector<HTMLElement>(MEDIA) ?? null;
        const from = media && inView(media) ? media : null;
        if (from) from.style.viewTransitionName = "lb-image";
        await transition("open", async () => {
          if (from) from.style.viewTransitionName = "";
          present();
          await within(ready, 400);
        });
      } else {
        await within(ready, 300);
        present();
        await play(dialog, "enter");
      }
      if (phase.current === "opening") phase.current = "open";
      warmNeighbours(next);
    },
    [commit, warmNeighbours],
  );

  const close = useCallback(
    async (fromHistory = false) => {
      const dialog = dialogRef.current;
      const at = current.current;
      if (!dialog || !at || phase.current === "closed" || phase.current === "closing") return;
      phase.current = "closing";
      if (!fromHistory && readEntry()) window.history.back();

      const trigger = findTrigger(at.slug, at.image, group.current);
      const dismiss = () => {
        if (dialog.open) dialog.close();
        commit(null);
        document.title = before.current.title;
      };

      if (canMorph()) {
        const media = trigger?.querySelector<HTMLElement>(MEDIA) ?? null;
        const to = media && inView(media) ? media : null;
        await transition("close", () => {
          dismiss();
          if (to) to.style.viewTransitionName = "lb-image";
        });
        if (to) to.style.viewTransitionName = "";
      } else {
        await play(dialog, "leave");
        dismiss();
        delete dialog.dataset.motion;
      }
      phase.current = "closed";
      (trigger ?? before.current.focus)?.focus({ preventScroll: true });
    },
    [commit],
  );

  /** Put the box away at once, when a link inside it has taken the visitor to another page. */
  const leave = useCallback(async () => {
    const dialog = dialogRef.current;
    leaving.current = false;
    if (!dialog || phase.current === "closed") return;
    phase.current = "closed";
    const dismiss = () => {
      if (dialog.open) dialog.close();
      commit(null);
    };
    if (canMorph()) await transition("leave", dismiss);
    else dismiss();
  }, [commit]);

  const show = useCallback(
    async (slug: string, image: number, direction: Direction) => {
      const dialog = dialogRef.current;
      const at = current.current;
      const project = getProject(slug);
      if (!dialog || !at || !project || phase.current === "closing" || phase.current === "closed") return;
      if (at.slug === slug && at.image === image) return;

      const newProject = slug !== at.slug;
      window.history.replaceState({ lightbox: { slug, image } }, "", `/work/${slug}`);
      if (newProject) {
        document.title = `${project.title} · ${site.name}`;
        // Keep that project's tile in view behind the box, so closing can fly the picture back into it.
        findTrigger(slug, image, group.current)?.scrollIntoView({ block: "nearest", behavior: "instant" });
      }

      const ready = warm(project.gallery[image]!);
      const morph = canMorph();
      const next: View = { ...at, slug, image, enter: morph || reducedMotion() ? undefined : direction };
      const apply = () => {
        commit(next);
        resetDrag();
        if (newProject) dialog.scrollTop = 0;
      };
      if (morph) {
        await transition(direction, async () => {
          apply();
          await within(ready, 300);
        });
      } else {
        await within(ready, 200);
        apply();
      }
      warmNeighbours(next);
    },
    [commit, resetDrag, warmNeighbours],
  );

  const go = useCallback(
    (delta: 1 | -1) => {
      const at = current.current;
      if (!at) return false;
      const steps = stepsOf(at.sequence);
      if (steps.length < 2) return false;
      const i = steps.findIndex((s) => s.slug === at.slug && s.image === at.image);
      const target = steps[(i + delta + steps.length) % steps.length]!;
      void show(target.slug, target.image, delta > 0 ? "next" : "prev");
      return true;
    },
    [show],
  );

  const goProject = useCallback(
    (delta: 1 | -1) => {
      const at = current.current;
      if (!at || at.sequence.length < 2) return;
      const i = at.sequence.indexOf(at.slug);
      const target = at.sequence[(i + delta + at.sequence.length) % at.sequence.length]!;
      void show(target, 0, delta > 0 ? "next" : "prev");
    },
    [show],
  );

  /** Opens or closes the box to match the history entry (Back, Forward, or returning from another page). */
  const sync = useCallback(() => {
    const entry = readEntry();
    if (entry && phase.current === "closed") {
      void open(entry.slug, entry.image, findTrigger(entry.slug, entry.image, null), false);
    } else if (!entry && (phase.current === "open" || phase.current === "opening")) {
      void close(true);
    }
  }, [open, close]);

  useEffect(() => {
    // A page loaded afresh never starts with the box open. Drop a marker left
    // in this history entry by an earlier visit, so Back and Forward don't
    // reopen it over the full project page.
    if (readEntry()) {
      const state = { ...(window.history.state as Record<string, unknown>) };
      delete state.lightbox;
      window.history.replaceState(state, "", window.location.href);
    }

    const triggerOf = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLAnchorElement>(TRIGGER) : null;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const trigger = triggerOf(event.target);
      const slug = trigger?.dataset.lightbox;
      if (!trigger || !slug || !getProject(slug)) return;
      // Runs before Next.js's own link handling, which then leaves the click alone.
      event.preventDefault();
      void open(slug, Number(trigger.dataset.lightboxImage) || 0, trigger, true);
    };

    // Start fetching the picture as soon as someone points at or focuses a tile.
    const onIntent = (event: Event) => {
      const trigger = triggerOf(event.target);
      const project = trigger?.dataset.lightbox ? getProject(trigger.dataset.lightbox) : undefined;
      const picture = project?.gallery[Number(trigger?.dataset.lightboxImage) || 0];
      if (picture) void warm(picture);
    };

    const onPopState = () => requestAnimationFrame(sync);

    window.addEventListener("click", onClick, true);
    window.addEventListener("pointerover", onIntent, { passive: true });
    window.addEventListener("focusin", onIntent);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("pointerover", onIntent);
      window.removeEventListener("focusin", onIntent);
      window.removeEventListener("popstate", onPopState);
    };
  }, [open, sync]);

  // The route changed: either Next.js restored a history entry (sync with it)
  // or a link inside the box went to another page (put the box away).
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (leaving.current) void leave();
      else sync();
    });
    return () => cancelAnimationFrame(frame);
    // Keyed on the route on purpose: it runs after every route change.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [pathname, sync, leave]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      go(event.key === "ArrowRight" ? 1 : -1);
      return;
    }
    if (event.key !== "Tab") return;
    // Keep Tab inside the box, wrapping from the last control to the first.
    const focusable = [
      ...event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex='0']"),
    ].filter((el) => el.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && (document.activeElement === first || !event.currentTarget.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const onDialogClick = (event: ReactMouseEvent<HTMLDialogElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[href^='/']") : null;
    if (link) leaving.current = true;
  };

  // Clicking the dimmed space around the picture closes the box, as people
  // expect; keyboard users have Esc and the Close button.
  const onStageClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (event.target === event.currentTarget || event.target === figureRef.current) void close();
  };

  // Swiping the picture (touch and pen) moves through the pictures; it follows the finger.
  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, t: event.timeStamp, dx: 0, axis: null };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (!d.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      d.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (d.axis === "x") {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // The pointer may already be gone; the swipe still works without capture.
        }
      }
    }
    if (d.axis !== "x") return;
    d.dx = dx;
    event.currentTarget.style.transition = "none";
    event.currentTarget.style.transform = `translateX(${dx}px)`;
  };

  const snapBack = () => {
    const figure = figureRef.current;
    drag.current = null;
    if (!figure || !figure.style.transform) return;
    figure.style.transition = "";
    figure.style.transform = "";
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    if (d.axis !== "x") {
      drag.current = null;
      return;
    }
    dragged.current = true;
    const speed = Math.abs(d.dx) / Math.max(1, event.timeStamp - d.t);
    const far = Math.abs(d.dx) > Math.min(80, event.currentTarget.clientWidth * 0.2);
    if ((far || (Math.abs(d.dx) > 24 && speed > 0.45)) && go(d.dx < 0 ? 1 : -1)) return;
    snapBack();
  };

  const project = view ? getProject(view.slug) : undefined;
  let content = null;
  if (view && project) {
    const picture = project.gallery[view.image]!;
    const count = project.gallery.length;
    const steps = stepsOf(view.sequence);
    const position = view.sequence.indexOf(view.slug);
    const total = view.sequence.length;
    const prevProject = total > 1 ? getProject(view.sequence[(position - 1 + total) % total]!) : undefined;
    const nextProject = total > 1 ? getProject(view.sequence[(position + 1) % total]!) : undefined;
    const projectServices = services.filter((s) => (project.services as string[]).includes(s.key));
    const facts = [
      { term: "Sector", value: project.sector },
      { term: "Status", value: statusLabels[project.status] },
      ...(project.location ? [{ term: "Location", value: project.location }] : []),
      ...(project.year ? [{ term: "Year", value: project.year }] : []),
    ];

    content = (
      <div className="lightbox__frame">
        <button ref={closeRef} type="button" className="lightbox__close" onClick={() => void close()}>
          <span className="lightbox__close-label">Close</span>
          <svg className="lightbox__close-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 2l12 12M14 2L2 14" />
          </svg>
        </button>

        {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Esc and the Close button do the same */}
        <div className="lightbox__stage" onClick={onStageClick}>
          {total > 1 && (
            <p className="lightbox__count">
              <span className="visually-hidden">Project </span>
              {pad(position + 1)}
              <span aria-hidden="true"> / </span>
              <span className="visually-hidden"> of </span>
              {pad(total)}
            </p>
          )}

          <div
            ref={figureRef}
            className="lightbox__figure"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={snapBack}
          >
            <Image
              key={`${view.slug}-${view.image}`}
              className="lightbox__img"
              src={picture.src}
              alt={picture.alt}
              sizes={stageSizes(picture)}
              quality={QUALITY}
              placeholder="blur"
              loading="eager"
              fetchPriority="high"
              draggable={false}
              data-enter={view.enter}
              style={
                {
                  "--lb-name": `lb-${view.slug}-${view.image}`,
                  "--ratio": picture.src.width / picture.src.height,
                } as CSSProperties
              }
            />
          </div>

          {steps.length > 1 && (
            <>
              <button
                type="button"
                className="lightbox__arrow lightbox__arrow--prev"
                aria-label="Previous image"
                onClick={() => go(-1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 12H4m6-6-6 6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                className="lightbox__arrow lightbox__arrow--next"
                aria-label="Next image"
                onClick={() => go(1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12h16m-6-6 6 6-6 6" />
                </svg>
              </button>
            </>
          )}

          {count > 1 && (
            <div className="lightbox__strip">
              <ol className="lightbox__thumbs" aria-label={`Images of ${project.title}`}>
                {project.gallery.map((thumb, i) => (
                  <li key={thumb.src.src}>
                    <button
                      type="button"
                      className="lightbox__thumb"
                      aria-label={`Image ${i + 1} of ${count}`}
                      aria-current={i === view.image ? "true" : undefined}
                      onClick={() => void show(view.slug, i, i > view.image ? "next" : "prev")}
                    >
                      <Image src={thumb.src} alt="" sizes="56px" quality={75} />
                    </button>
                  </li>
                ))}
              </ol>
              <p className="lightbox__index" aria-hidden="true">
                {view.image + 1} / {count}
              </p>
            </div>
          )}
        </div>

        <div className="lightbox__panel">
          <p className="tag tag--inline lightbox__status">{statusLabels[project.status]}</p>
          <h2 id="lightbox-title" className="lightbox__title">
            {project.title}
          </h2>
          <p className="lightbox__summary">{project.summary}</p>

          <dl className="lightbox__facts">
            {facts.map((fact) => (
              <div key={fact.term}>
                <dt>{fact.term}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div className="lightbox__facts-wide">
              <dt>Scope</dt>
              <dd>
                <ul className="lightbox__list">
                  {project.scope.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
            {projectServices.length > 0 && (
              <div className="lightbox__facts-wide">
                <dt>{projectServices.length > 1 ? "Services" : "Service"}</dt>
                <dd>
                  <ul className="lightbox__list">
                    {projectServices.map((s) => (
                      <li key={s.key}>
                        <Link className="lightbox__service" href={s.href}>
                          {s.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>

          <div className="lightbox__actions">
            <Link
              className="button button--solid"
              href={`/enquire?type=${project.services[0]}&ref=${encodeURIComponent(project.slug)}`}
            >
              Start a similar project
            </Link>
            {view.ownPage !== project.slug && (
              // A plain link: the address bar already shows this page's URL, so
              // load it properly rather than as a client-side navigation.
              // oxlint-disable-next-line nextjs/no-html-link-for-pages
              <a className="text-link lightbox__page-link" href={`/work/${project.slug}`}>
                View full case study{" "}
                <span className="text-link__arrow" aria-hidden="true">
                  →
                </span>
              </a>
            )}
          </div>

          {prevProject && nextProject && (
            <nav className="lightbox__pager" aria-label="Projects">
              {/* With two projects, previous and next are the same one: show it once. */}
              {total > 2 && (
                <button type="button" className="lightbox__pager-button" onClick={() => goProject(-1)}>
                  <span className="lightbox__pager-label">← Previous project</span>
                  <span className="lightbox__pager-title">{prevProject.title}</span>
                </button>
              )}
              <button
                type="button"
                className="lightbox__pager-button lightbox__pager-button--next"
                onClick={() => goProject(1)}
              >
                <span className="lightbox__pager-label">Next project →</span>
                <span className="lightbox__pager-title">{nextProject.title}</span>
              </button>
            </nav>
          )}
        </div>

        <p className="visually-hidden" aria-live="polite" aria-atomic="true">
          {`${project.title}, image ${view.image + 1} of ${count}.`}
        </p>
      </div>
    );
  }

  return (
    // The dialog handles the keys and link clicks of everything inside it.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-labelledby="lightbox-title"
      onCancel={(event) => {
        event.preventDefault();
        void close();
      }}
      onClose={() => {
        // The browser closed it without asking (some force Esc through after a
        // repeat press): tidy up the same way.
        if (phase.current !== "open" && phase.current !== "opening") return;
        phase.current = "closed";
        commit(null);
        document.title = before.current.title;
        if (readEntry()) window.history.back();
      }}
      onKeyDown={onKeyDown}
      onClick={onDialogClick}
    >
      {content}
    </dialog>
  );
}
