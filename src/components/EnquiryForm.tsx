"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import {
  HONEYPOT_FIELD,
  budgets,
  enquiryAsText,
  limits,
  mailtoHref,
  normaliseEnquiry,
  projectTypes,
  validateEnquiry,
  type Enquiry,
  type EnquiryField,
  type FieldErrors,
} from "@/lib/enquiry";
import { site } from "@/lib/site";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "sent"; name: string }
  | { kind: "handoff"; enquiry: Enquiry }
  | { kind: "error"; message: string };

const fieldOrder: EnquiryField[] = ["name", "email", "phone", "projectType", "location", "budget", "message"];

const fieldLabels: Record<EnquiryField, string> = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  projectType: "Project type",
  location: "Location",
  budget: "Budget",
  message: "About your project",
};

const empty: Enquiry = {
  name: "",
  email: "",
  phone: "",
  projectType: "",
  location: "",
  budget: "",
  message: "",
};

const noopSubscribe = () => () => {};

function firstName(name: string) {
  return name.split(" ")[0] || name;
}

export function EnquiryForm({ defaultType = "" }: { defaultType?: string }) {
  const uid = useId();
  const id = (field: string) => `${uid}-${field}`;
  // false while server rendering and hydrating, true once the form is interactive.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [values, setValues] = useState<Enquiry>(() => ({
    ...empty,
    projectType: projectTypes.some((t) => t.value === defaultType) ? (defaultType as Enquiry["projectType"]) : "",
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<EnquiryField, boolean>>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false);

  useEffect(() => {
    if (status.kind === "sent" || status.kind === "handoff") doneRef.current?.focus();
    if (status.kind === "error") alertRef.current?.focus();
  }, [status]);

  const update = (field: EnquiryField, value: string) => {
    const next = { ...values, [field]: value } as Enquiry;
    setValues(next);
    // Once a field has been visited (or the form submitted), keep its message
    // in step with what is typed so errors clear as soon as they're fixed.
    if (touched[field] || showSummary) {
      const fieldErrors = validateEnquiry(normaliseEnquiry(next));
      setErrors((prev) => ({ ...prev, [field]: fieldErrors[field] }));
    }
  };

  const blur = (field: EnquiryField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const raw = values[field];
    // Don't scold someone for tabbing through an empty field they haven't filled yet.
    if (!raw && !showSummary) return;
    const fieldErrors = validateEnquiry(normaliseEnquiry(values));
    setErrors((prev) => ({ ...prev, [field]: fieldErrors[field] }));
  };

  const focusField = (field: EnquiryField) => {
    const form = formRef.current;
    if (!form) return;
    const el =
      field === "projectType"
        ? form.querySelector<HTMLInputElement>('input[name="projectType"]:checked') ??
          form.querySelector<HTMLInputElement>('input[name="projectType"]')
        : form.querySelector<HTMLElement>(`[name="${field}"]`);
    el?.focus();
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) return;

    const form = event.currentTarget;
    const trap = (form.elements.namedItem(HONEYPOT_FIELD) as HTMLInputElement | null)?.value ?? "";
    const enquiry = normaliseEnquiry(values as unknown as Record<string, unknown>);
    const found = validateEnquiry(enquiry);
    setErrors(found);
    setShowSummary(true);
    setTouched(Object.fromEntries(fieldOrder.map((f) => [f, true])));

    const invalid = fieldOrder.filter((f) => found[f]);
    if (invalid.length > 0) {
      setStatus({ kind: "idle" });
      requestAnimationFrame(() => {
        summaryRef.current?.focus();
      });
      return;
    }

    inFlight.current = true;
    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/enquire", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...enquiry, [HONEYPOT_FIELD]: trap }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: boolean; delivered?: boolean; message?: string; errors?: FieldErrors }
        | null;

      if (res.ok && data?.ok) {
        if (data.delivered) setStatus({ kind: "sent", name: enquiry.name });
        else setStatus({ kind: "handoff", enquiry });
        return;
      }
      if (res.status === 422 && data?.errors) {
        setErrors(data.errors);
        setStatus({ kind: "idle" });
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }
      setStatus({
        kind: "error",
        message: data?.message ?? "Something went wrong sending your enquiry.",
      });
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      setStatus({
        kind: "error",
        message: timedOut
          ? "The connection timed out before your enquiry was sent."
          : "We couldn't reach our server. Please check your connection.",
      });
    } finally {
      inFlight.current = false;
    }
  };

  const reset = () => {
    setValues(empty);
    setErrors({});
    setTouched({});
    setShowSummary(false);
    setCopied(false);
    setStatus({ kind: "idle" });
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus());
  };

  const copyEnquiry = async (enquiry: Enquiry) => {
    try {
      await navigator.clipboard.writeText(enquiryAsText(enquiry));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (status.kind === "sent") {
    return (
      <div className="form-done" ref={doneRef} tabIndex={-1} role="status" aria-live="polite">
        <svg className="done-check" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
          <circle cx="24" cy="24" r="23" pathLength={1} />
          <path d="M15 24.5l6 6 12-13" pathLength={1} />
        </svg>
        <span className="eyebrow">Enquiry sent</span>
        <h2 style={{ marginTop: 18 }}>Thank you, {firstName(status.name)}.</h2>
        <p>
          Your enquiry is with the studio. We&apos;ll be in touch soon to talk through your project and
          arrange a consultation.
        </p>
        <Link className="button button--outline" href="/">
          Back to the homepage
        </Link>
        <div>
          <button type="button" className="text-link link-button" onClick={reset}>
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  if (status.kind === "handoff") {
    const { enquiry } = status;
    return (
      <div className="form-done" ref={doneRef} tabIndex={-1} role="status" aria-live="polite">
        <span className="eyebrow">One last step</span>
        <h2 style={{ marginTop: 18 }}>Send it from your email.</h2>
        <p>
          Thank you, {firstName(enquiry.name)}. Your enquiry is written and ready: open it in your email app
          and press send, and it will come straight to the studio at {site.email}.
        </p>
        <a className="button button--solid" href={mailtoHref(site.email, enquiry)}>
          Open in your email app
        </a>
        <p>
          No email app on this device?{" "}
          <button
            type="button"
            className="text-link link-button"
            onClick={() => copyEnquiry(enquiry)}
          >
            Copy your enquiry
          </button>{" "}
          and email it to {site.email}, or call us on{" "}
          <a className="text-link" href={site.phone.href}>
            {site.phone.display}
          </a>
          .
        </p>
        <p aria-live="polite" className="field-hint">
          {copied ? "Copied to your clipboard." : ""}
        </p>
        <button type="button" className="text-link link-button" onClick={() => setStatus({ kind: "idle" })}>
          Edit your enquiry
        </button>
      </div>
    );
  }

  const invalidFields = showSummary ? fieldOrder.filter((f) => errors[f]) : [];
  const submitting = status.kind === "submitting";
  const messageLength = values.message.trim().length;

  const describedBy = (field: EnquiryField, hint?: boolean) =>
    [errors[field] && touched[field] ? id(`${field}-error`) : null, hint ? id(`${field}-hint`) : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const errorText = (field: EnquiryField) =>
    errors[field] && touched[field] ? (
      <p className="field-error" id={id(`${field}-error`)}>
        {errors[field]}
      </p>
    ) : null;

  const invalid = (field: EnquiryField) => (errors[field] && touched[field] ? true : undefined);

  return (
    <form
      ref={formRef}
      className="form"
      action="/api/enquire"
      method="post"
      noValidate={hydrated}
      onSubmit={onSubmit}
      aria-describedby={id("required-note")}
      aria-busy={submitting}
    >
      {invalidFields.length > 0 && (
        <div className="form-alert" ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby={id("summary-title")}>
          <h2 id={id("summary-title")}>
            {invalidFields.length === 1 ? "There is 1 thing to fix" : `There are ${invalidFields.length} things to fix`}
          </h2>
          <ul>
            {invalidFields.map((field) => (
              <li key={field}>
                <a
                  href={`#${id(field)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    focusField(field);
                  }}
                >
                  {fieldLabels[field]}: {errors[field]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {status.kind === "error" && (
        <div className="form-alert" ref={alertRef} tabIndex={-1} role="alert">
          <h2>Your enquiry hasn&apos;t been sent</h2>
          <p style={{ marginTop: 6 }}>
            {status.message} Your details are still here, so you can try again, or{" "}
            <a href={mailtoHref(site.email, normaliseEnquiry(values as unknown as Record<string, unknown>))}>
              send it by email
            </a>{" "}
            instead.
          </p>
        </div>
      )}

      <p id={id("required-note")} className="field-hint field--full" style={{ marginTop: 0 }}>
        Fields marked <span className="req" aria-hidden="true">*</span>
        <span className="visually-hidden">with an asterisk</span> are required.
      </p>

      <div className="field">
        <label htmlFor={id("name")}>
          Name <span className="req" aria-hidden="true">*</span>
        </label>
        <input
          id={id("name")}
          className="input"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={limits.name}
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          onBlur={() => blur("name")}
          aria-invalid={invalid("name")}
          aria-describedby={describedBy("name")}
        />
        {errorText("name")}
      </div>

      <div className="field">
        <label htmlFor={id("email")}>
          Email <span className="req" aria-hidden="true">*</span>
        </label>
        <input
          id={id("email")}
          className="input"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={limits.email}
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          onBlur={() => blur("email")}
          aria-invalid={invalid("email")}
          aria-describedby={describedBy("email")}
        />
        {errorText("email")}
      </div>

      <div className="field">
        <label htmlFor={id("phone")}>
          Phone <span className="optional">(optional)</span>
        </label>
        <input
          id={id("phone")}
          className="input"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={limits.phone}
          value={values.phone}
          onChange={(e) => update("phone", e.target.value)}
          onBlur={() => blur("phone")}
          aria-invalid={invalid("phone")}
          aria-describedby={describedBy("phone")}
        />
        {errorText("phone")}
      </div>

      <div className="field">
        <label htmlFor={id("location")}>
          Location <span className="optional">(optional)</span>
        </label>
        <input
          id={id("location")}
          className="input"
          name="location"
          type="text"
          autoComplete="address-level2"
          placeholder="e.g. Richmond, London"
          maxLength={limits.location}
          value={values.location}
          onChange={(e) => update("location", e.target.value)}
          onBlur={() => blur("location")}
          aria-invalid={invalid("location")}
          aria-describedby={describedBy("location")}
        />
        {errorText("location")}
      </div>

      <fieldset className="field field--full" id={id("projectType")} aria-describedby={describedBy("projectType")}>
        <legend>
          Project type <span className="req" aria-hidden="true">*</span>
        </legend>
        <div className="choices" data-invalid={invalid("projectType")}>
          {projectTypes.map((type) => (
            <label key={type.value} className="choice">
              <input
                type="radio"
                name="projectType"
                value={type.value}
                required
                checked={values.projectType === type.value}
                onChange={(e) => update("projectType", e.target.value)}
                onBlur={() => blur("projectType")}
              />
              <span>{type.label}</span>
            </label>
          ))}
        </div>
        {errorText("projectType")}
      </fieldset>

      <div className="field field--full">
        <label htmlFor={id("budget")}>
          Budget <span className="optional">(optional)</span>
        </label>
        <select
          id={id("budget")}
          className="input"
          name="budget"
          value={values.budget}
          onChange={(e) => update("budget", e.target.value)}
          onBlur={() => blur("budget")}
          aria-invalid={invalid("budget")}
          aria-describedby={describedBy("budget")}
        >
          {budgets.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
        {errorText("budget")}
      </div>

      <div className="field field--full">
        <label htmlFor={id("message")}>
          About your project <span className="req" aria-hidden="true">*</span>
        </label>
        <textarea
          id={id("message")}
          className="input"
          name="message"
          required
          rows={7}
          placeholder="The space, what you'd like to change, and any timings we should know about."
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          onBlur={() => blur("message")}
          aria-invalid={invalid("message")}
          aria-describedby={describedBy("message", true)}
        />
        <div className="field-meta">
          {errorText("message")}
          <p
            id={id("message-hint")}
            className={`field-hint counter${messageLength > limits.message ? " counter--over" : ""}`}
          >
            {messageLength.toLocaleString("en-GB")} / {limits.message.toLocaleString("en-GB")}
            <span className="visually-hidden"> characters</span>
          </p>
        </div>
      </div>

      <div className="honeypot" aria-hidden="true">
        <label htmlFor={id(HONEYPOT_FIELD)}>Leave this field empty</label>
        <input id={id(HONEYPOT_FIELD)} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="form-actions">
        <button className="button button--solid" type="submit" disabled={submitting} aria-disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner" aria-hidden="true" />
              Sending…
            </>
          ) : (
            "Send enquiry"
          )}
        </button>
        <p>We&apos;ll only use these details to reply to your enquiry.</p>
      </div>
    </form>
  );
}
