"use client";

import { useEffect, useState } from "react";
import { Inbox, Loader2, Mail, MailOpen, Reply, Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAdminStats } from "@/components/admin/AdminShell";
import { Notice, useConfirm, useToast } from "@/components/admin/kit/feedback";
import { LettersSkeleton, ToolbarSkeleton } from "@/components/admin/kit/skeletons";
import { AdminPageHeader, EmptyNote } from "@/components/admin/kit/layout";

interface MessageItem {
  _id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useAdminStats();
  const [items, setItems] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/contact")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setItems)
      .catch(() => setError("Could not load the messages. Check the connection and reload the page."))
      .finally(() => setLoading(false));
  }, []);

  async function setRead(id: string, read: boolean) {
    const res = await fetch(`/api/contact/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((i) => (i._id === id ? { ...i, read } : i)));
      refresh();
    } else toast("Could not update the message.", "error");
  }

  async function remove(item: MessageItem) {
    const ok = await confirm({ title: `Delete the message from ${item.name}?`, body: "It will be gone for good. This cannot be undone.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    setBusy(item._id);
    const res = await fetch(`/api/contact/${item._id}`, { method: "DELETE" });
    setBusy(null);
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i._id !== item._id));
      refresh();
      toast("Message deleted.");
    } else toast("Could not delete the message.", "error");
  }

  const unreadCount = items.filter((i) => !i.read).length;
  const q = search.toLowerCase();
  const visible = items.filter(
    (i) => (filter === "all" || !i.read) && (i.name.toLowerCase().includes(q) || i.email.toLowerCase().includes(q) || (i.subject ?? "").toLowerCase().includes(q) || i.message.toLowerCase().includes(q)),
  );

  return (
    <div>
      <AdminPageHeader
        group="Overview"
        title="Messages"
        description="Everything sent through the contact form (“Dear Sameer…”) on the About page. Reply opens your email app with the address filled in."
        siteLink={{ label: "About → Get in Touch", href: "/about#contact" }}
      />

      {items.length > 0 && (
        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search</span>
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              placeholder="Search by name, email, subject or words in the message…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-lg border border-border bg-surface pr-3 pl-9 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>
          <div role="group" aria-label="Show" className="flex rounded-lg border border-border bg-surface p-1">
            {([
              ["all", `All ${items.length}`],
              ["unread", `Unread ${unreadCount}`],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors", filter === value ? "bg-ink text-background" : "text-muted hover:text-foreground")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <>
          <ToolbarSkeleton filter={false} />
          <LettersSkeleton />
        </>
      ) : error ? (
        <Notice tone="error">{error}</Notice>
      ) : items.length === 0 ? (
        <EmptyNote icon={<Inbox className="size-5" />} title="No messages yet">
          When someone writes through the contact form on the About page, their letter arrives here.
        </EmptyNote>
      ) : visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ink/20 px-6 py-10 text-center text-sm text-muted">
          {filter === "unread" && !q ? "No unread messages. You're all caught up." : "Nothing matches that search."}
        </p>
      ) : (
        <ul className="space-y-4">
          {visible.map((item) => (
            <li
              key={item._id}
              className={cn(
                "bg-ruled relative rounded-lg border bg-paper py-5 pr-5 pl-8 shadow-[0_6px_20px_var(--shadow-color)] transition-opacity",
                item.read ? "border-ink/10" : "border-accent/40",
                busy === item._id && "opacity-50",
              )}
              style={{ ["--rule" as string]: "1.6rem" }}
            >
              <span aria-hidden className={cn("absolute inset-y-0 left-4 w-[1.5px]", item.read ? "bg-ink/10" : "bg-accent/60")} />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2">
                    {!item.read && <span className="rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[0.55rem] font-bold tracking-wider text-white uppercase">New</span>}
                    <span className={cn("font-heading text-lg", item.read ? "font-semibold" : "font-bold")}>{item.name}</span>
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    <a href={`mailto:${item.email}`} className="font-mono hover:text-accent">
                      {item.email}
                    </a>
                    {" · "}
                    {new Date(item.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button asChild size="sm">
                    <a
                      href={`mailto:${item.email}?subject=${encodeURIComponent(item.subject ? `Re: ${item.subject}` : "Re: your message on 1000brains")}`}
                      onClick={() => !item.read && setRead(item._id, true)}
                    >
                      <Reply />
                      Reply
                    </a>
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => setRead(item._id, !item.read)} title={item.read ? "Mark as unread" : "Mark as read"} aria-label={item.read ? "Mark as unread" : "Mark as read"}>
                    {item.read ? <Mail /> : <MailOpen />}
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => remove(item)} title="Delete" aria-label="Delete message" className="hover:bg-red-500/10 hover:text-red-600">
                    {busy === item._id ? <Loader2 className="animate-spin" /> : <Trash2 />}
                  </Button>
                </div>
              </div>
              {/* Plain text on purpose: messages come from the public, never render them as HTML. */}
              {item.subject && <p className="mt-3 font-heading text-base font-semibold break-words text-heading">{item.subject}</p>}
              <p className={cn(item.subject ? "mt-1" : "mt-3", "text-sm leading-[1.6rem] break-words whitespace-pre-wrap")}>{item.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
