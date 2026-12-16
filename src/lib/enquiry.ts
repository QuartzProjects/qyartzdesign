/**
 * Enquiry form schema and validation, shared by the browser form and the API
 * route so both apply exactly the same rules.
 */

export const projectTypes = [
  { value: "interior-design", label: "Interior Design" },
  { value: "retail-commercial", label: "Retail & Commercial" },
  { value: "3d-design", label: "3D Design" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export const budgets = [
  { value: "", label: "Select a range (optional)" },
  { value: "under-25k", label: "Under £25k" },
  { value: "25k-75k", label: "£25k – £75k" },
  { value: "75k-150k", label: "£75k – £150k" },
  { value: "150k-plus", label: "£150k +" },
  { value: "undecided", label: "Not decided yet" },
] as const;

export type ProjectType = (typeof projectTypes)[number]["value"];

export type Enquiry = {
  name: string;
  email: string;
  phone: string;
  projectType: ProjectType | "";
  location: string;
  budget: string;
  message: string;
};

export type EnquiryField = keyof Enquiry;
export type FieldErrors = Partial<Record<EnquiryField, string>>;

export const limits = {
  name: 100,
  email: 254,
  phone: 30,
  location: 120,
  message: 5000,
  messageMin: 10,
} as const;

/** The hidden field bots fill in and people never see. */
export const HONEYPOT_FIELD = "company_website";

// Control characters (other than tab/newline in the message) have no place in a
// form like this and are a classic header-injection vector.
// oxlint-disable-next-line no-control-regex -- matching control characters is the point
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
// oxlint-disable-next-line no-control-regex -- as above
const SINGLE_LINE_CONTROL = /[\u0000-\u001F\u007F]/;
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const PHONE = /^\+?[0-9][0-9 ().-]{5,}$/;

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** Pull the known fields out of untrusted input, trimmed, ignoring anything else. */
export function normaliseEnquiry(input: Record<string, unknown>): Enquiry {
  return {
    name: str(input.name).trim().replace(/\s+/g, " "),
    email: str(input.email).trim(),
    phone: str(input.phone).trim(),
    projectType: str(input.projectType).trim() as Enquiry["projectType"],
    location: str(input.location).trim().replace(/\s+/g, " "),
    budget: str(input.budget).trim(),
    message: str(input.message).replace(/\r\n?/g, "\n").trim(),
  };
}

export function validateEnquiry(e: Enquiry): FieldErrors {
  const errors: FieldErrors = {};

  if (!e.name) errors.name = "Please tell us your name.";
  else if (e.name.length < 2) errors.name = "Please enter your full name.";
  else if (e.name.length > limits.name)
    errors.name = `Please keep your name under ${limits.name} characters.`;
  else if (SINGLE_LINE_CONTROL.test(e.name)) errors.name = "Your name contains characters we can't accept.";

  if (!e.email) errors.email = "Please enter your email address so we can reply.";
  else if (e.email.length > limits.email || !EMAIL.test(e.email))
    errors.email = "Please enter a valid email address, like name@example.com.";

  if (e.phone) {
    if (e.phone.length > limits.phone || !PHONE.test(e.phone))
      errors.phone = "Please enter a valid phone number, or leave this blank.";
  }

  if (!e.projectType) errors.projectType = "Please choose the kind of project.";
  else if (!projectTypes.some((t) => t.value === e.projectType))
    errors.projectType = "Please choose one of the listed project types.";

  if (e.location.length > limits.location)
    errors.location = `Please keep the location under ${limits.location} characters.`;
  else if (SINGLE_LINE_CONTROL.test(e.location))
    errors.location = "The location contains characters we can't accept.";

  if (e.budget && !budgets.some((b) => b.value === e.budget))
    errors.budget = "Please choose one of the listed budget ranges.";

  if (!e.message) errors.message = "Please tell us a little about your project.";
  else if (e.message.length < limits.messageMin)
    errors.message = `Please add a little more detail (at least ${limits.messageMin} characters).`;
  else if (e.message.length > limits.message)
    errors.message = `Please keep your message under ${limits.message.toLocaleString("en-GB")} characters.`;
  else if (CONTROL_CHARS.test(e.message))
    errors.message = "Your message contains characters we can't accept.";

  return errors;
}

export function labelFor<T extends readonly { value: string; label: string }[]>(
  list: T,
  value: string,
): string {
  return list.find((item) => item.value === value)?.label ?? value;
}

/** Plain-text body used for both the studio email and the mailto fallback. */
export function enquiryAsText(e: Enquiry): string {
  const details = [
    `Name: ${e.name}`,
    `Email: ${e.email}`,
    e.phone ? `Phone: ${e.phone}` : null,
    `Project type: ${labelFor(projectTypes, e.projectType)}`,
    e.location ? `Location: ${e.location}` : null,
    e.budget ? `Budget: ${labelFor(budgets, e.budget)}` : null,
  ].filter((line): line is string => line !== null);
  return `${details.join("\n")}\n\n${e.message}`;
}

export function enquirySubject(e: Enquiry): string {
  return `Project enquiry: ${labelFor(projectTypes, e.projectType)} (${e.name})`;
}

export function mailtoHref(to: string, e: Enquiry): string {
  return `mailto:${to}?subject=${encodeURIComponent(enquirySubject(e))}&body=${encodeURIComponent(
    enquiryAsText(e),
  )}`;
}
