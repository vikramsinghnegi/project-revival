import { useCms } from "@/hooks/use-cms";
import { db } from "@/lib/cms-admin";
import { format, startOfToday } from "date-fns";
import { CalendarDays, CheckCircle2, MessageCircle, TriangleAlert } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TIME_SLOTS, buildWhatsAppUrl, enquirySchema } from "@/lib/enquiry";
import { useProjects } from "@/hooks/use-projects";
import { DHARKOT_RIDGE } from "@/lib/site";
import { cn } from "@/lib/utils";

import { btn } from "./styles";

type Errors = Partial<Record<"name" | "mobile" | "project" | "message" | "consent", string>>;
type Status = { kind: "idle" } | { kind: "opened"; url: string } | { kind: "blocked"; url: string };

const fieldBase =
  "mt-1.5 rounded-xl border border-input bg-background px-3 text-base shadow-none transition-colors hover:border-stone focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-gold/40";
const field = `${fieldBase} h-11 data-[size=default]:h-11`;
const labelCls = "text-[13px] font-semibold leading-snug tracking-normal text-foreground";
const card =
  "relative min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card p-4 shadow-soft sm:p-6";

/** `defaultProject` is the project's name as shown in the list. */
export function EnquiryForm({
  defaultProject = DHARKOT_RIDGE.name,
  className,
}: {
  defaultProject?: string;
  className?: string;
}) {
  const id = useId();
  const cms = useCms();
  const upcoming = useProjects().filter((p) => cms.projects[p.slug]?.enquiry !== false);
  const projectNames = Array.from(
    new Set([
      ...(cms.dharkot.visible && cms.dharkot.enquiry ? [cms.dharkot.name] : []),
      ...upcoming.map((p) => p.name),
    ]),
  );
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [project, setProject] = useState<string>(
    projectNames.includes(defaultProject) ? defaultProject : (projectNames[0] ?? "General enquiry"),
  );
  const [date, setDate] = useState<Date | undefined>();
  const [dateOpen, setDateOpen] = useState(false);
  const [time, setTime] = useState<string>("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSubmitError("");
    const parsed = enquirySchema.safeParse({
      name,
      mobile,
      project: projectNames.includes(project) ? project : (projectNames[0] ?? "General enquiry"),
      consent,
      ...(date ? { date: format(date, "EEE, d MMM yyyy") } : {}),
      ...(time ? { time } : {}),
      ...(message.trim() ? { message } : {}),
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "name" ||
          key === "mobile" ||
          key === "project" ||
          key === "message" ||
          key === "consent"
        ) {
          next[key] ??= issue.message;
        }
      }
      setErrors(next);
      setStatus({ kind: "idle" });
      return;
    }
    setErrors({});
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubmitError("Enter a valid email address.");
      return;
    }
    setSending(true);
    const url = buildWhatsAppUrl(parsed.data, cms.contact.whatsapp);
    try {
      const { error } = await db.rpc("aarvana_submit_enquiry", {
        p: { ...parsed.data, email, source: window.location.pathname },
      });
      if (error) throw error;
      setStatus({ kind: "opened", url });
    } catch {
      setSubmitError(
        "Could not save your request to the website. You can still send it directly using WhatsApp.",
      );
      setStatus({ kind: "blocked", url });
    } finally {
      setSending(false);
    }
  }

  if (status.kind === "opened") {
    return (
      <div className={cn(card, className)} role="status">
        <CheckCircle2 className="size-9 text-gold-ink" aria-hidden="true" />
        <h3 className="mt-6 text-3xl md:text-4xl">Your enquiry has been saved.</h3>
        <p className="mt-4 text-muted-foreground">
          Your request is stored for the project team. You can also send your details on WhatsApp. A
          visit is confirmed only when the team responds — a request does not reserve an
          appointment, and no payment is needed.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href={status.url} target="_blank" rel="noreferrer" className={btn.primary}>
            Continue on WhatsApp
          </a>
          <button type="button" onClick={() => setStatus({ kind: "idle" })} className={btn.outline}>
            Edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={cn(card, className)}>
      <span className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden="true" />
      <div className="mb-4 flex items-center gap-3 border-b border-border pb-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-gold">
          <CalendarDays className="size-5" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="eyebrow text-gold-ink">Site visit</p>
          <p className="font-serif text-2xl leading-tight text-primary sm:text-[1.75rem]">
            Request a site visit
          </p>
        </div>
      </div>
      <div className="grid min-w-0 gap-x-4 gap-y-3 sm:grid-cols-2 [&>*]:min-w-0">
        <div>
          <Label htmlFor={`${id}-name`} className={labelCls}>
            Full name *
          </Label>
          <Input
            id={`${id}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={80}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${id}-name-err` : undefined}
            className={field}
          />
          {errors.name ? (
            <p id={`${id}-name-err`} className="mt-2 text-xs text-destructive">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div>
          <Label htmlFor={`${id}-mobile`} className={labelCls}>
            Mobile number *
          </Label>
          <Input
            id={`${id}-mobile`}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            aria-invalid={Boolean(errors.mobile)}
            aria-describedby={errors.mobile ? `${id}-mobile-err` : undefined}
            className={field}
          />
          {errors.mobile ? (
            <p id={`${id}-mobile-err`} className="mt-2 text-xs text-destructive">
              {errors.mobile}
            </p>
          ) : null}
        </div>

        <div>
          <Label htmlFor={id + "-email"} className={labelCls}>
            Email (optional)
          </Label>
          <Input
            id={id + "-email"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            maxLength={254}
            className={field}
          />
        </div>

        <div>
          <Label htmlFor={`${id}-project`} className={labelCls}>
            Project
          </Label>
          <Select
            value={
              projectNames.includes(project) ? project : (projectNames[0] ?? "General enquiry")
            }
            onValueChange={setProject}
          >
            <SelectTrigger id={`${id}-project`} className={cn(field, "w-full")}>
              <SelectValue placeholder="Choose a project" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              {(projectNames.length ? projectNames : ["General enquiry"]).map((n) => (
                <SelectItem key={n} value={n}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.project ? (
            <p className="mt-2 text-xs text-destructive">{errors.project}</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor={`${id}-date`} className={labelCls}>
            Preferred date
          </Label>
          <Popover open={dateOpen} onOpenChange={setDateOpen}>
            <PopoverTrigger asChild>
              <button
                id={`${id}-date`}
                type="button"
                className={cn(
                  field,
                  "flex w-full cursor-pointer items-center justify-between text-left outline-hidden",
                  !date && "text-muted-foreground",
                )}
              >
                <span className="min-w-0 truncate">
                  {date ? format(date, "EEE, d MMM yyyy") : "Select a date"}
                </span>
                <CalendarDays className="size-4 shrink-0 text-gold-ink" aria-hidden="true" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto overflow-hidden rounded-2xl p-0" align="start">
              <Calendar
                mode="single"
                selected={date}
                disabled={{ before: startOfToday() }}
                onSelect={(d) => {
                  setDate(d);
                  setDateOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
        <div>
          <Label htmlFor={`${id}-time`} className={labelCls}>
            Preferred time (IST)
          </Label>
          <Select value={time} onValueChange={setTime}>
            <SelectTrigger id={`${id}-time`} className={cn(field, "w-full")}>
              <SelectValue placeholder="Select a time" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl p-1">
              {TIME_SLOTS.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor={`${id}-message`} className={labelCls}>
            Message (optional)
          </Label>
          <Textarea
            id={`${id}-message`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={600}
            rows={2}
            className={cn(fieldBase, "min-h-16 py-2 resize-y")}
          />
          {errors.message ? (
            <p className="mt-2 text-xs text-destructive">{errors.message}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-secondary/70 p-3">
        <Checkbox
          id={`${id}-consent`}
          checked={consent}
          onCheckedChange={(v) => setConsent(v === true)}
          aria-invalid={Boolean(errors.consent)}
          className="mt-1 size-5 rounded-md border-primary"
        />
        <Label
          htmlFor={`${id}-consent`}
          className="text-[13px] font-normal leading-relaxed text-muted-foreground"
        >
          I agree to be contacted by Aarvana Estates about this enquiry. Submitting stores my
          details for the project team; I may also choose to send them via WhatsApp.
        </Label>
      </div>
      {errors.consent ? <p className="mt-2 text-xs text-destructive">{errors.consent}</p> : null}

      {status.kind === "blocked" ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-destructive/40 p-4 text-sm"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <p>
            WhatsApp could not be opened automatically.{" "}
            <a
              href={status.url}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-primary underline underline-offset-4"
            >
              Open WhatsApp with your details
            </a>
            .
          </p>
        </div>
      ) : null}

      {submitError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {submitError}
        </p>
      )}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={sending}
          className={cn(btn.primary, "min-h-11 px-5 py-3 tracking-[0.12em] max-sm:w-full")}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          {sending ? "Saving request…" : "Request a Site Visit"}
        </button>
        <p className="text-xs text-muted-foreground">Project enquiries · {cms.contact.phone}</p>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        A visit is confirmed only when the team responds. No payment is required to request a site
        visit.
      </p>
    </form>
  );
}
