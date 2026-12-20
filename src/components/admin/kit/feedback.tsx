"use client";

// Feedback for the admin: toasts after saving or deleting, a confirmation
// dialog in place of the browser's confirm(), notices and status stamps.
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

// ---------- Toasts ----------
type Tone = "success" | "error" | "info";
interface Toast {
  id: number;
  tone: Tone;
  text: string;
}
const ToastContext = createContext<(text: string, tone?: Tone) => void>(() => {});

export const useToast = () => useContext(ToastContext);

const TONE_ICON = { success: CheckCircle2, error: XCircle, info: Info };

// ---------- Confirm ----------
interface ConfirmOptions {
  title: string;
  body?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}
const ConfirmContext = createContext<(options: ConfirmOptions) => Promise<boolean>>(async () => false);

/** Ask before doing something; resolves true when the person agrees. */
export const useConfirm = () => useContext(ConfirmContext);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const toast = useCallback((text: string, tone: Tone = "success") => {
    const id = ++nextId.current;
    setToasts((prev) => [...prev, { id, tone, text }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), tone === "error" ? 6000 : 3200);
  }, []);

  const [pending, setPending] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);
  const confirm = useCallback(
    (options: ConfirmOptions) => new Promise<boolean>((resolve) => setPending({ ...options, resolve })),
    [],
  );
  const settle = (ok: boolean) => {
    pending?.resolve(ok);
    setPending(null);
  };

  return (
    <ToastContext.Provider value={toast}>
      <ConfirmContext.Provider value={confirm}>
        {children}

        <Dialog open={!!pending} onOpenChange={(open) => !open && settle(false)}>
          <DialogContent showCloseButton={false} className="max-w-md bg-paper">
            <div className="flex gap-4">
              {pending?.danger && (
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-500/10 text-red-600">
                  <AlertTriangle className="size-5" />
                </span>
              )}
              <div>
                <DialogTitle className="text-xl">{pending?.title}</DialogTitle>
                {pending?.body && <DialogDescription className="mt-2 leading-relaxed">{pending.body}</DialogDescription>}
              </div>
            </div>
            <div className="mt-2 flex justify-end gap-2">
              <Button variant="outline" onClick={() => settle(false)}>
                {pending?.cancelLabel ?? "Cancel"}
              </Button>
              <Button
                autoFocus
                onClick={() => settle(true)}
                className={cn(pending?.danger && "bg-red-600 shadow-red-600/20 hover:bg-red-700")}
              >
                {pending?.confirmLabel ?? "OK"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[80] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
          {toasts.map((t) => {
            const Icon = TONE_ICON[t.tone];
            return (
              <div
                key={t.id}
                role={t.tone === "error" ? "alert" : "status"}
                className={cn(
                  "enter pointer-events-auto flex items-start gap-3 rounded-lg border bg-paper px-4 py-3 text-sm shadow-[0_12px_30px_var(--shadow-color)]",
                  t.tone === "success" && "border-emerald-500/40",
                  t.tone === "error" && "border-red-500/40",
                  t.tone === "info" && "border-border",
                )}
              >
                <Icon
                  className={cn(
                    "mt-0.5 size-4 shrink-0",
                    t.tone === "success" && "text-emerald-600",
                    t.tone === "error" && "text-red-600",
                    t.tone === "info" && "text-accent",
                  )}
                />
                <span className="leading-snug">{t.text}</span>
              </div>
            );
          })}
        </div>
      </ConfirmContext.Provider>
    </ToastContext.Provider>
  );
}

// ---------- Small pieces ----------

/** A message box: an error, a success or a tip. */
export function Notice({ tone = "info", children, className }: { tone?: Tone | "warning"; children: React.ReactNode; className?: string }) {
  const styles = {
    info: "border-primary/20 bg-primary/5 text-foreground/85",
    success: "border-emerald-500/30 bg-emerald-500/8 text-emerald-800 dark:text-emerald-300",
    error: "border-red-500/30 bg-red-500/8 text-red-700 dark:text-red-300",
    warning: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  };
  const Icon = { info: Info, success: CheckCircle2, error: XCircle, warning: AlertTriangle }[tone];
  return (
    <div role={tone === "error" ? "alert" : undefined} className={cn("flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed", styles[tone], className)}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Spinner({ label = "Loading…", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn("flex items-center justify-center gap-2 py-16 text-sm text-muted", className)}>
      <Loader2 className="size-4 animate-spin" />
      {label}
    </div>
  );
}

/** "Published" or "Draft", as a rubber stamp. */
export function StatusStamp({ published, className }: { published?: boolean; className?: string }) {
  const live = published !== false;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-[3px] border-2 border-double px-1.5 font-mono text-[0.6rem] font-bold tracking-[0.15em] uppercase",
        live ? "border-emerald-600/60 text-emerald-700 dark:border-emerald-400/60 dark:text-emerald-400" : "border-amber-600/60 text-amber-700 dark:border-amber-400/60 dark:text-amber-400",
        className,
      )}
    >
      {live ? "Live" : "Draft"}
    </span>
  );
}
