"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { buttonVariants } from "@allfitone/react/components/button";
import { Checkbox } from "@allfitone/react/components/checkbox";
import { Field, FieldError, FieldLabel } from "@allfitone/react/components/field";
import { Input } from "@allfitone/react/components/input";
import { Textarea } from "@allfitone/react/components/textarea";
import { FoundationIcon } from "@allfitone/react/icons";
import { cn } from "@allfitone/react/lib/utils";

import { NewTabHint } from "@/components/new-tab-hint";
import { contactLimits, isPlausibleEmail, sendContactMessage } from "@/lib/contact";
import { content, type Language } from "@/lib/content";
import { legalPath } from "@/lib/legal/documents";
import { localizedPath } from "@/lib/site-config";

type FieldName = "name" | "email" | "message" | "consent";
type Status = "idle" | "pending" | "sent" | "rate-limited" | "failed";

const fieldOrder: readonly FieldName[] = ["name", "email", "message", "consent"];

/**
 * The contact form: who writes, where to answer, the message, and the authorization to process
 * them (Ley 1581 de 2012). It validates on submit with its own messages, so they follow the
 * page's language: each field says what it needs, and the first one takes the keyboard and is
 * announced. A message that could not leave stays written, to send again. Sent, the form gives
 * way to the confirmation, which takes focus.
 */
export function ContactForm({ language }: { language: Language }) {
  const copy = content[language].contactForm;
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [recipient, setRecipient] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const firstError = fieldOrder.find((field) => errors[field]);
  const pending = status === "pending";

  useEffect(() => {
    if (status === "sent") sentRef.current?.focus();
  }, [status]);

  function clearError(field: FieldName) {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const read = (field: FieldName) => String(data.get(field) ?? "").trim();
    const [name, email, message] = [read("name"), read("email"), read("message")];

    const found: Partial<Record<FieldName, string>> = {};
    if (!name) found.name = copy.errorName;
    if (!email) found.email = copy.errorEmail;
    else if (!isPlausibleEmail(email)) found.email = copy.errorEmailShape;
    if (!message) found.message = copy.errorMessage;
    if (data.get("consent") !== "yes") found.consent = copy.errorConsent;

    setErrors(found);
    const first = fieldOrder.find((field) => found[field]);
    if (first) {
      setStatus("idle");
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(`${id}-${first}`)}`)?.focus();
      return;
    }

    setStatus("pending");
    const outcome = await sendContactMessage({ name, email, message, language, consent: true });
    if (outcome === "sent") setRecipient(email);
    setStatus(outcome);
  }

  if (status === "sent") {
    const [before, after] = copy.sentBody.split("{email}");
    return (
      <div className="contact-panel contact-sent">
        <h2 ref={sentRef} tabIndex={-1} className="contact-sent-title">{copy.sentTitle}</h2>
        <p className="contact-sent-copy">{before}<strong>{recipient}</strong>{after}</p>
        <button type="button" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "hero-action contact-secondary")} onClick={() => setStatus("idle")}>{copy.again}</button>
      </div>
    );
  }

  /** What each control shares: its name, its label's target and its error. */
  const control = (field: FieldName) => ({
    id: `${id}-${field}`,
    name: field,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
  });
  const message = (field: FieldName) => (
    <FieldError id={`${id}-${field}-error`} role={field === firstError ? "alert" : undefined}>{errors[field]}</FieldError>
  );
  const [consentBefore, consentLink, consentAfter] = copy.consent.split(/[[\]]/);

  return (
    <form ref={formRef} className="contact-panel contact-form" noValidate onSubmit={submit} aria-busy={pending}>
      <Field>
        <FieldLabel htmlFor={`${id}-name`}>{copy.name}</FieldLabel>
        <Input {...control("name")} autoComplete="name" autoCapitalize="words" maxLength={contactLimits.name} readOnly={pending} onChange={() => clearError("name")} />
        {message("name")}
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-email`}>{copy.email}</FieldLabel>
        <Input {...control("email")} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={contactLimits.email} readOnly={pending} onChange={() => clearError("email")} />
        {message("email")}
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-message`}>{copy.message}</FieldLabel>
        <Textarea {...control("message")} className="contact-message" maxLength={contactLimits.message} readOnly={pending} onChange={() => clearError("message")} />
        {message("message")}
      </Field>
      <div>
        <div className="contact-consent">
          <Checkbox {...control("consent")} value="yes" aria-labelledby={`${id}-consent-label`} disabled={pending} onCheckedChange={() => clearError("consent")} />
          <label id={`${id}-consent-label`} htmlFor={`${id}-consent`}>
            {consentBefore}
            <a className="contact-policy" href={localizedPath(language, legalPath("privacy"))} target="_blank" rel="noopener noreferrer">
              {consentLink}
              <NewTabHint copy={content[language]} />
            </a>
            {consentAfter}
          </label>
        </div>
        {message("consent")}
      </div>
      <button type="submit" className={cn(buttonVariants({ size: "lg" }), "landing-action hero-action contact-submit")} disabled={pending}>
        {pending ? copy.pending : copy.submit}
        <FoundationIcon name={pending ? "loading" : "forward"} className={pending ? "animate-spin" : undefined} data-icon="inline-end" decorative />
      </button>
      {status === "failed" || status === "rate-limited" ? (
        <FieldError>{status === "failed" ? copy.failed : copy.rateLimited}</FieldError>
      ) : null}
    </form>
  );
}
