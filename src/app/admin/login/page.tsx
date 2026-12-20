"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Brain, Eye, EyeOff, Loader2, Lock, LogIn, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputBase } from "@/components/admin/kit/fields";
import { cn } from "@/lib/utils";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", { email, password, redirect: false });

      if (result?.error) {
        setError("That email and password do not match. Check them and try again.");
      } else {
        // Only follow same-site admin paths, to avoid an open redirect.
        const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
        const target = callbackUrl && callbackUrl.startsWith("/admin") && !callbackUrl.startsWith("//") ? callbackUrl : "/admin";
        router.push(target);
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-12">
      <div aria-hidden className="bg-graph mask-fade-radial pointer-events-none absolute inset-0 opacity-70" />

      <div className="enter relative w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="logo-blot mb-4 grid size-14 place-items-center bg-accent text-white shadow-lg">
            <Brain className="size-7" />
          </span>
          <h1 className="font-heading text-3xl font-bold text-heading">1000brains</h1>
          <p className="mt-1.5 font-mono text-[0.65rem] tracking-[0.25em] text-muted uppercase">Studio admin</p>
        </div>

        <form onSubmit={handleSubmit} className="relative -rotate-[0.4deg] rounded-xl border border-ink/10 bg-paper p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05),0_18px_40px_var(--shadow-color)] md:p-7">
          <span aria-hidden className="tape -top-3 left-1/2 w-24 -translate-x-1/2 rotate-[-3deg]" />
          <h2 className="font-heading text-xl font-semibold text-heading">Sign in</h2>
          <p className="mt-1 mb-6 text-sm text-muted">Use the admin email and password to edit the site.</p>

          {error && (
            <div role="alert" className="mb-5 flex items-start gap-2 rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2.5 text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(inputBase, "h-11 pl-10")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(inputBase, "h-11 pr-11 pl-10")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
          </div>

          <Button type="submit" size="lg" disabled={loading} className="mt-6 w-full">
            {loading ? <Loader2 className="animate-spin" /> : <LogIn />}
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <Link href="/" className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted hover:text-accent">
          <ArrowLeft className="size-3.5" />
          Back to the website
        </Link>
      </div>
    </div>
  );
}
