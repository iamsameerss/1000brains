"use client";

// The last resort: shown when even the root layout fails, so it brings its
// own document and styles. Kept simple on purpose.
import "./globals.css";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="grid min-h-svh place-items-center bg-background px-6 text-foreground">
        <title>Something went wrong | Sameer Sahasrabudhe</title>
        <main className="max-w-md text-center">
          <p className="font-mono text-xs tracking-[0.25em] text-muted uppercase">1000brains</p>
          <h1 className="mt-4 font-serif text-3xl font-bold text-heading">Something went wrong</h1>
          <p className="mt-3 text-muted">The site couldn&rsquo;t load just now. Trying again usually fixes it.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => retry()} className="h-11 rounded-full bg-accent px-6 text-sm font-medium text-white hover:bg-accent-dark">
              Try again
            </button>
            {/* A full page load, since the app itself failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="inline-flex h-11 items-center rounded-full border border-border px-6 text-sm font-medium hover:border-accent hover:text-accent">
              Home page
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
