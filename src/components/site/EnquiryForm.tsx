import { format, startOfToday } from "date-fns";
import { CalendarDays, CheckCircle2, MessageCircle, TriangleAlert } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TIME_SLOTS, buildWhatsAppUrl, enquirySchema } from "@/lib/enquiry";
import { useProjects } from "@/hooks/use-projects";
import { DHARKOT_RIDGE, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

import { btn } from "./styles";

type Errors = Partial<Record<"name" | "mobile" | "project" | "message" | "consent", string>>;
type Status = { kind: "idle" } | { kind: "opened"; url: string } | { kind: "blocked"; url: string };

const field =
  "h-12 rounded-none border-0 border-b border-input bg-transparent px-0 text-base shadow-none focus-visible:border-primary focus-visible:ring-0";
const labelCls = "eyebrow text-muted-foreground";

/** `defaultProject` is the project's name as shown in the list. */
export function EnquiryForm({ defaultProject = DHARKOT_RIDGE.name, className }: { defaultProject?: string; className?: string }) {
  const id = useId();
  const upcoming = useProjects();
  const projectNames = Array.from(new Set([DHARKOT_RIDGE.name, ...upcoming.map((p) => p.name), defaultProject]));
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [project, setProject] = useState<string>(defaultProject);
  const [date, setDate] = useState<Date | undefined>();
  const [dateOpen, setDateOpen] = useState(false);
  const [time, setTime] = useState<string>("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = enquirySchema.safeParse({
      name,
      mobile,
      project,
      consent,
      ...(date ? { date: format(date, "EEE, d MMM yyyy") } : {}),
      ...(time ? { time } : {}),
      ...(message.trim() ? { message } : {}),
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "mobile" || key === "project" || key === "message" || key === "consent") {
          next[key] ??= issue.message;
        }
      }
      setErrors(next);
      setStatus({ kind: "idle" });
      return;
    }
    setErrors({});
    const url = buildWhatsAppUrl(parsed.data);
    const win = window.open(url, "_blank");
    if (win) {
      win.opener = null;
      setStatus({ kind: "opened", url });
    } else {
      setStatus({ kind: "blocked", url });
    }
  }

  if (status.kind === "opened") {
    return (
      <div className={cn("bg-card p-8 shadow-soft md:p-12", className)} role="status">
        <CheckCircle2 className="size-9 text-gold-ink" aria-hidden="true" />
        <h3 className="mt-6 text-3xl md:text-4xl">WhatsApp has opened with your details.</h3>
        <p className="mt-4 text-muted-foreground">
          Your request is not sent until you press send in WhatsApp. A visit is confirmed only when the team responds — a
          request does not reserve an appointment, and no payment is needed.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href={status.url} target="_blank" rel="noreferrer" className={btn.primary}>
            Open WhatsApp again
          </a>
          <button type="button" onClick={() => setStatus({ kind: "idle" })} className={btn.outline}>
            Edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={cn("bg-card p-7 shadow-soft md:p-12", className)}>
      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        <div>
          <Label htmlFor={`${id}-name`} className={labelCls}>Full name *</Label>
          <Input id={`${id}-name`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80}
            aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? `${id}-name-err` : undefined} className={field} />
          {errors.name ? <p id={`${id}-name-err`} className="mt-2 text-xs text-destructive">{errors.name}</p> : null}
        </div>
        <div>
          <Label htmlFor={`${id}-mobile`} className={labelCls}>Mobile number *</Label>
          <Input id={`${id}-mobile`} value={mobile} onChange={(e) => setMobile(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" maxLength={20}
            aria-invalid={Boolean(errors.mobile)} aria-describedby={errors.mobile ? `${id}-mobile-err` : undefined} className={field} />
          {errors.mobile ? <p id={`${id}-mobile-err`} className="mt-2 text-xs text-destructive">{errors.mobile}</p> : null}
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor={`${id}-project`} className={labelCls}>Project</Label>
          <Select value={project} onValueChange={setProject}>
            <SelectTrigger id={`${id}-project`} className={cn(field, "w-full")}>
              <SelectValue placeholder="Choose a project" />
            </SelectTrigger>
            <SelectContent>
              {projectNames.map((n) => (
                <SelectItem key={n} value={n}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.project ? <p className="mt-2 text-xs text-destructive">{errors.project}</p> : null}
        </div>

        <div>
          <Label htmlFor={`${id}-date`} className={labelCls}>Preferred date</Label>
          <Popover open={dateOpen} onOpenChange={setDateOpen}>
            <PopoverTrigger asChild>
              <button id={`${id}-date`} type="button"
                className={cn(field, "flex w-full cursor-pointer items-center justify-between border-b text-left outline-hidden focus-visible:border-primary", !date && "text-muted-foreground")}>
                {date ? format(date, "EEE, d MMM yyyy") : "Select a date"}
                <CalendarDays className="size-4 text-gold-ink" aria-hidden="true" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={date} disabled={{ before: startOfToday() }}
                onSelect={(d) => { setDate(d); setDateOpen(false); }} />
            </PopoverContent>
          </Popover>
        </div>
        <div>
          <Label htmlFor={`${id}-time`} className={labelCls}>Preferred time (IST)</Label>
          <Select value={time} onValueChange={setTime}>
            <SelectTrigger id={`${id}-time`} className={cn(field, "w-full")}>
              <SelectValue placeholder="Select a time" />
            </SelectTrigger>
            <SelectContent>
              {TIME_SLOTS.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor={`${id}-message`} className={labelCls}>Message (optional)</Label>
          <Textarea id={`${id}-message`} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={600} rows={3}
            className="mt-1 min-h-24 rounded-none border-0 border-b border-input bg-transparent px-0 text-base shadow-none focus-visible:border-primary focus-visible:ring-0" />
          {errors.message ? <p className="mt-2 text-xs text-destructive">{errors.message}</p> : null}
        </div>
      </div>

      <div className="mt-7 flex items-start gap-3">
        <Checkbox id={`${id}-consent`} checked={consent} onCheckedChange={(v) => setConsent(v === true)}
          aria-invalid={Boolean(errors.consent)} className="mt-1 rounded-none border-primary" />
        <Label htmlFor={`${id}-consent`} className="text-sm font-normal leading-relaxed text-muted-foreground">
          I agree to be contacted by Aarvana Estates about this enquiry. Submitting opens WhatsApp and shares the details
          above with the project team.
        </Label>
      </div>
      {errors.consent ? <p className="mt-2 text-xs text-destructive">{errors.consent}</p> : null}

      {status.kind === "blocked" ? (
        <div role="alert" className="mt-6 flex items-start gap-3 border border-destructive/40 p-4 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
          <p>
            WhatsApp could not be opened automatically.{" "}
            <a href={status.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">
              Open WhatsApp with your details
            </a>
            .
          </p>
        </div>
      ) : null}

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" className={btn.primary}>
          <MessageCircle className="size-4" aria-hidden="true" />
          Request a Site Visit
        </button>
        <p className="text-xs text-muted-foreground">Sent via WhatsApp to {SITE.whatsappDisplay}</p>
      </div>
      <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
        A visit is confirmed only when the team responds. No payment is required to request a site visit.
      </p>
    </form>
  );
}
