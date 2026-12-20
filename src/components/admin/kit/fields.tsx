"use client";

// Form fields for the admin, in the studio style. Every field has a visible
// label, an optional "required" mark, a plain-language hint and an example,
// so whoever fills it in knows what goes there and where it shows up.
import { createContext, useContext, useId, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import DynamicIcon from "@/components/ui/DynamicIcon";
import { ICON_NAMES } from "@/lib/page-content";

interface FieldCtx {
  id: string;
  describedBy?: string;
  required?: boolean;
}
const FieldContext = createContext<FieldCtx | null>(null);

/** The id and aria wiring of the field an input sits in. */
function useField() {
  return useContext(FieldContext) ?? { id: undefined, describedBy: undefined, required: undefined };
}

export const inputBase =
  "w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-colors placeholder:text-muted/60 hover:border-ink/25 focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-60";

export function Field({
  label,
  required,
  hint,
  example,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  /** What this is and where it shows on the site. */
  hint?: React.ReactNode;
  /** A sample value, shown under the hint. */
  example?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  const hintId = hint || example ? `${id}-hint` : undefined;
  return (
    <FieldContext.Provider value={{ id, describedBy: hintId, required }}>
      <div className={cn("space-y-1.5", className)}>
        <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          {label}
          {required ? (
            <span className="text-accent" aria-hidden>
              *
            </span>
          ) : (
            <span className="text-xs font-normal text-muted">(optional)</span>
          )}
        </label>
        {children}
        {(hint || example) && (
          <p id={hintId} className="text-xs leading-relaxed text-muted">
            {hint}
            {example && (
              <>
                {hint ? " " : null}
                <span className="text-muted/80">
                  e.g. <span className="font-mono text-[0.7rem] text-foreground/70">{example}</span>
                </span>
              </>
            )}
          </p>
        )}
      </div>
    </FieldContext.Provider>
  );
}

export function TextInput({
  value,
  onChange,
  className,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: string; onChange: (value: string) => void }) {
  const f = useField();
  return (
    <input
      id={f.id}
      aria-describedby={f.describedBy}
      required={f.required}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputBase, "h-10", className)}
      {...props}
    />
  );
}

export function NumberInput({
  value,
  onChange,
  className,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  value: number | null | undefined;
  onChange: (value: number | null) => void;
}) {
  const f = useField();
  return (
    <input
      id={f.id}
      aria-describedby={f.describedBy}
      required={f.required}
      type="number"
      inputMode="numeric"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      className={cn(inputBase, "h-10 tabular-nums", className)}
      {...props}
    />
  );
}

export function TextArea({
  value,
  onChange,
  className,
  rows = 3,
  ...props
}: Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
}) {
  const f = useField();
  return (
    <textarea
      id={f.id}
      aria-describedby={f.describedBy}
      required={f.required}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(inputBase, "resize-y py-2 leading-relaxed", className)}
      {...props}
    />
  );
}

export function SelectInput<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  className?: string;
}) {
  const f = useField();
  return (
    <select
      id={f.id}
      aria-describedby={f.describedBy}
      required={f.required}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className={cn(inputBase, "h-10 cursor-pointer pr-8", className)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** Choice between a few options, shown as buttons. */
export function ChoiceInput<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string; hint?: string }[];
}) {
  const f = useField();
  return (
    <div role="radiogroup" id={f.id} aria-describedby={f.describedBy} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            title={o.hint}
            className={cn(
              "rounded-lg border px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
              on ? "border-accent bg-accent/10 font-medium text-accent" : "border-border bg-surface text-foreground/80 hover:border-ink/30",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** An on/off switch with its own label and explanation. */
export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-ink/25">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className={cn("h-6 w-11 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40", checked ? "bg-accent" : "bg-ink/20")} />
        <span className={cn("absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
      </span>
    </label>
  );
}

/**
 * A list of short values (authors, tags, awards...) typed one at a time.
 * Enter or a comma adds the value; pasting a comma or line separated list
 * adds them all.
 */
export function TagInput({
  value,
  onChange,
  placeholder = "Type and press Enter",
  separators = /[,\n]/,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  /** What splits a typed or pasted list. Awards may contain commas, so they split on new lines only. */
  separators?: RegExp;
}) {
  const f = useField();
  const [draft, setDraft] = useState("");

  function add(text: string) {
    const parts = text
      .split(separators)
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !value.includes(s));
    if (parts.length) onChange([...value, ...parts]);
    setDraft("");
  }

  return (
    <div className={cn(inputBase, "flex min-h-10 flex-wrap items-center gap-1.5 px-2 py-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20")}>
      {value.map((tag, i) => (
        <span key={tag + i} className="inline-flex max-w-full items-center gap-1 rounded-md border border-ink/15 bg-paper py-0.5 pr-1 pl-2 text-xs">
          <span className="truncate">{tag}</span>
          <button
            type="button"
            onClick={() => onChange(value.filter((_, j) => j !== i))}
            aria-label={`Remove ${tag}`}
            className="grid size-4 place-items-center rounded text-muted hover:bg-red-500/10 hover:text-red-600"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={f.id}
        aria-describedby={f.describedBy}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || (e.key === "," && separators.test(","))) {
            e.preventDefault();
            add(draft);
          } else if (e.key === "Backspace" && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => draft.trim() && add(draft)}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text");
          if (separators.test(text)) {
            e.preventDefault();
            add(text);
          }
        }}
        placeholder={value.length ? "" : placeholder}
        className="h-7 min-w-32 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted/60"
      />
    </div>
  );
}

/** A titled group of fields inside a form. */
export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("space-y-5 border-t border-dashed border-ink/15 pt-6 first:border-t-0 first:pt-0", className)}>
      <legend className="sr-only">{title}</legend>
      <div aria-hidden>
        <p className="font-mono text-[0.65rem] tracking-[0.2em] text-accent uppercase">{title}</p>
        {description && <p className="mt-1 text-xs text-muted">{description}</p>}
      </div>
      {children}
    </fieldset>
  );
}

/** Two fields side by side on wide screens. */
export function FieldRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-5 sm:grid-cols-2", className)}>{children}</div>;
}

/** Pick one icon from the set the site can show. */
export function IconPicker({ value, onChange }: { value?: string; onChange: (icon: string) => void }) {
  const f = useField();
  return (
    <div role="radiogroup" id={f.id} aria-describedby={f.describedBy} className="flex flex-wrap gap-1 rounded-lg border border-border bg-surface p-1.5">
      {ICON_NAMES.map((name) => (
        <button
          key={name}
          type="button"
          role="radio"
          aria-checked={value === name}
          title={name}
          aria-label={name}
          onClick={() => onChange(name)}
          className={cn(
            "grid size-9 place-items-center rounded-md border transition-colors",
            value === name ? "border-accent bg-accent text-white" : "border-transparent text-muted hover:bg-accent/10 hover:text-accent",
          )}
        >
          <DynamicIcon name={name} className="size-4" />
        </button>
      ))}
    </div>
  );
}
