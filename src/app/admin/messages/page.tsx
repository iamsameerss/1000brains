"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Inbox, Search, Trash2, Mail, MailOpen, Reply } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageItem {
  _id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [items, setItems] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    fetch("/api/contact")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(setItems)
      .catch(() => setError("Could not load messages. Check the database connection."))
      .finally(() => setLoading(false));
  }, []);

  async function setRead(id: string, read: boolean) {
    const res = await fetch(`/api/contact/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read }),
    });
    if (res.ok) setItems((prev) => prev.map((i) => (i._id === id ? { ...i, read } : i)));
  }

  async function deleteItem(id: string) {
    if (!confirm("Delete this message? This cannot be undone.")) return;
    const res = await fetch(`/api/contact/${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((i) => i._id !== id));
  }

  const unreadCount = items.filter((i) => !i.read).length;
  const query = search.toLowerCase();
  const filtered = items.filter(
    (i) =>
      (filter === "all" || !i.read) &&
      (i.name.toLowerCase().includes(query) ||
        i.email.toLowerCase().includes(query) ||
        i.message.toLowerCase().includes(query))
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-heading font-bold">Messages</h1>
        <p className="text-sm text-muted font-body">
          Sent through the contact form on the About page
          {unreadCount > 0 && ` · ${unreadCount} unread`}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-body text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all"
          />
        </div>
        <div className="flex gap-1 p-1 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-body font-medium capitalize transition-colors cursor-pointer",
                filter === f ? "bg-accent/10 text-accent" : "text-muted hover:text-foreground"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full mx-auto" />
        </div>
      ) : error ? (
        <div className="glass-card p-6 text-center text-sm font-body text-red-600 dark:text-red-400">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Inbox className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <p className="text-muted font-body">
            {search ? "No matches" : filter === "unread" ? "No unread messages" : "No messages yet"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item, i) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 10) * 0.03 }}
              className={cn("glass-card p-5", !item.read && "border-l-4 border-l-accent")}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="min-w-0">
                  <p className={cn("font-body", item.read ? "font-medium" : "font-semibold")}>
                    {item.name}
                  </p>
                  <p className="text-xs text-muted font-body truncate">
                    {item.email} ·{" "}
                    {new Date(item.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <a
                    href={`mailto:${item.email}?subject=${encodeURIComponent("Re: your message on 1000brains")}`}
                    onClick={() => !item.read && setRead(item._id, true)}
                    title="Reply by email"
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-accent hover:bg-accent/10 transition-colors"
                  >
                    <Reply className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => setRead(item._id, !item.read)}
                    title={item.read ? "Mark as unread" : "Mark as read"}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer"
                  >
                    {item.read ? <Mail className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => deleteItem(item._id)}
                    title="Delete"
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {/* Plain text on purpose: messages come from the public, never render them as HTML. */}
              <p className="text-sm font-body whitespace-pre-wrap break-words">{item.message}</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
