"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { BUSINESS_EMAIL } from "@/lib/config/site";
import { SERVICE_INTERESTS, isServiceInterest } from "@/lib/data/service-interests";
import { postJson } from "@/lib/http/client";
import { LIMITS, enquirySchema, fieldErrorsFrom, type EnquiryField } from "@/lib/validation/enquiry";
import { cn } from "@/lib/utils";

type Status = { kind: "idle" } | { kind: "submitting" } | { kind: "success"; message: string } | { kind: "error"; message: string };

type Errors = Partial<Record<EnquiryField, string>>;

const FIELD_ORDER: EnquiryField[] = ["name", "email", "organization", "interest", "description", "tools", "timeline", "phone", "consent"];

const inputClasses =
  "mt-2 block w-full rounded-sm border border-border-strong bg-surface px-3.5 py-2.5 text-base text-fg shadow-sm transition-colors focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent aria-[invalid=true]:border-error";

function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-fg">
        {label}
        {optional ? <span className="ml-1.5 font-normal text-fg-muted">(optional)</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, hint: boolean, error?: string) {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

export function EnquiryForm() {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const interestRef = useRef<HTMLSelectElement>(null);
  const startedAt = useRef<number | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => {
    startedAt.current = Date.now();
    // Read here rather than from the server so the page stays fully static.
    const interest = new URLSearchParams(window.location.search).get("interest");
    if (interestRef.current && isServiceInterest(interest)) interestRef.current.value = interest;
  }, []);

  useEffect(() => {
    if (status.kind === "success" || status.kind === "error") resultRef.current?.focus();
  }, [status]);

  function focusFirstError(next: Errors) {
    const first = FIELD_ORDER.find((field) => next[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "submitting") return;
    const data = new FormData(event.currentTarget);
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      organization: String(data.get("organization") ?? ""),
      interest: String(data.get("interest") ?? ""),
      description: String(data.get("description") ?? ""),
      tools: String(data.get("tools") ?? ""),
      timeline: String(data.get("timeline") ?? ""),
      phone: String(data.get("phone") ?? ""),
      consent: data.get("consent") === "on",
      website: String(data.get("website") ?? ""),
      elapsedMs: startedAt.current ? Date.now() - startedAt.current : undefined,
    };

    const checked = enquirySchema.safeParse(payload);
    if (!checked.success) {
      const next = fieldErrorsFrom(checked.error);
      setErrors(next);
      setStatus({ kind: "idle" });
      focusFirstError(next);
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });
    const result = await postJson("/api/enquiry", payload);
    if (result.ok) {
      setStatus({ kind: "success", message: result.data.message ?? "Thank you. Your enquiry has been sent." });
      return;
    }
    const serverErrors = (result.data.fieldErrors ?? {}) as Errors;
    if (Object.keys(serverErrors).length) {
      setErrors(serverErrors);
      focusFirstError(serverErrors);
    }
    setStatus({
      kind: "error",
      message:
        result.data.message ??
        (result.status === 0
          ? `We could not reach the server. Please check your connection, or email ${BUSINESS_EMAIL}.`
          : `Something went wrong. Please try again, or email ${BUSINESS_EMAIL}.`),
    });
  }

  if (status.kind === "success") {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="rounded-xl border border-success/30 bg-success-soft p-8 outline-none">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success text-white">
          <Check className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-fg">Enquiry sent</h2>
        <p className="mt-3 text-base leading-relaxed text-fg-muted">{status.message}</p>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">A confirmation email may follow. If it does not arrive, your enquiry has still reached us.</p>
        <Link href="/how-we-work" className={buttonVariants({ variant: "secondary", className: "mt-6" })}>
          See how we work
        </Link>
      </div>
    );
  }

  const submitting = status.kind === "submitting";
  const errorCount = Object.keys(errors).length;
  const textField = (name: EnquiryField) => ({
    id: id(name),
    name,
    "aria-invalid": !!errors[name],
    className: inputClasses,
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-describedby={`${uid}-required-note`} className="space-y-6">
      <p id={`${uid}-required-note`} className="text-sm text-fg-muted">
        All fields are required unless marked optional.
      </p>

      {errorCount > 0 ? (
        <div role="alert" className="rounded-lg border border-error/30 bg-error-soft p-4 text-sm text-error">
          Please check {errorCount === 1 ? "1 field" : `${errorCount} fields`} below.
        </div>
      ) : null}

      {status.kind === "error" ? (
        <div ref={resultRef} tabIndex={-1} role="alert" className="rounded-lg border border-error/30 bg-error-soft p-4 text-sm text-error outline-none">
          {status.message}
        </div>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={id("name")} label="Name" error={errors.name}>
          <input {...textField("name")} type="text" autoComplete="name" maxLength={LIMITS.name} required aria-describedby={describedBy(id("name"), false, errors.name)} />
        </Field>
        <Field id={id("email")} label="Email" error={errors.email}>
          <input {...textField("email")} type="email" autoComplete="email" inputMode="email" maxLength={LIMITS.email} required aria-describedby={describedBy(id("email"), false, errors.email)} />
        </Field>
        <Field id={id("organization")} label="Organization" optional error={errors.organization}>
          <input {...textField("organization")} type="text" autoComplete="organization" maxLength={LIMITS.organization} aria-describedby={describedBy(id("organization"), false, errors.organization)} />
        </Field>
        <Field id={id("interest")} label="Service interest" error={errors.interest}>
          <select ref={interestRef} {...textField("interest")} required defaultValue="" aria-describedby={describedBy(id("interest"), false, errors.interest)}>
            <option value="" disabled>
              Select a service
            </option>
            {SERVICE_INTERESTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field
        id={id("description")}
        label="Project description"
        hint="Describe the process, what happens today, and what a better result would look like. Please do not include passwords or confidential data."
        error={errors.description}
      >
        <textarea {...textField("description")} rows={6} maxLength={LIMITS.description.max} required aria-describedby={describedBy(id("description"), true, errors.description)} />
      </Field>

      <Field id={id("tools")} label="Current tools" optional hint="For example: your CRM, inbox, booking system or spreadsheets." error={errors.tools}>
        <textarea {...textField("tools")} rows={3} maxLength={LIMITS.tools} aria-describedby={describedBy(id("tools"), true, errors.tools)} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={id("timeline")} label="Timeline" optional error={errors.timeline}>
          <input {...textField("timeline")} type="text" maxLength={LIMITS.timeline} aria-describedby={describedBy(id("timeline"), false, errors.timeline)} />
        </Field>
        <Field id={id("phone")} label="WhatsApp or phone" optional error={errors.phone}>
          <input {...textField("phone")} type="tel" autoComplete="tel" inputMode="tel" maxLength={LIMITS.phone} aria-describedby={describedBy(id("phone"), false, errors.phone)} />
        </Field>
      </div>

      {/* Honeypot: visually hidden and skipped by assistive technology and keyboard. */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Leave this field empty</label>
        <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id={id("consent")}
            name="consent"
            type="checkbox"
            required
            aria-invalid={!!errors.consent}
            aria-describedby={describedBy(id("consent"), false, errors.consent)}
            className="mt-1 h-4 w-4 shrink-0 rounded-sm border-border-strong accent-[var(--color-accent)]"
          />
          <label htmlFor={id("consent")} className="text-sm leading-relaxed text-fg-muted">
            I have read the{" "}
            <Link href="/legal#privacy" className="text-accent underline underline-offset-2">
              privacy notice
            </Link>{" "}
            and understand that RayneOps will use these details to reply to this enquiry and send a one-off confirmation email. This does
            not sign me up for marketing.
          </label>
        </div>
        {errors.consent ? (
          <p id={`${id("consent")}-error`} className="mt-1.5 pl-7 text-sm font-medium text-error">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-center")}>
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? "Sending…" : "Send enquiry"}
        </Button>
        <p className="text-sm text-fg-muted" aria-live="polite">
          {submitting ? "Sending your enquiry…" : null}
        </p>
      </div>
    </form>
  );
}
