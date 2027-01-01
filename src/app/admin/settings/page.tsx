"use client";

// Profile & settings: who Sameer is on the site (name, photo, bio, CV), the
// logo and tagline, the impact numbers, PhD scholars, and contact links.
import { useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import RichTextArea from "@/components/admin/RichTextArea";
import ImageField from "@/components/admin/ImageField";
import { Field, FieldRow, NumberInput, TextInput } from "@/components/admin/kit/fields";
import { Notice, useToast } from "@/components/admin/kit/feedback";
import { SettingsSkeleton } from "@/components/admin/kit/skeletons";
import { useUnsavedWarning } from "@/components/admin/kit/hooks";
import { AdminPageHeader, Panel } from "@/components/admin/kit/layout";
import { cn } from "@/lib/utils";

interface Scholar {
  name: string;
  institution: string;
  topic: string;
}

type SocialKey = "email" | "gmail" | "linkedin" | "twitter" | "facebook" | "instagram" | "scholar" | "youtube" | "blog";
type StatKey = "learners" | "blogVisits" | "yearsExperience" | "phdScholars";

interface SettingsForm {
  heroTitle: string;
  heroSubtitle: string;
  bio: string;
  profileImage: string;
  cvUrl: string;
  logoText: string;
  tagline: string;
  stats: Record<StatKey, number>;
  socialLinks: Record<SocialKey, string>;
  phdScholars: Scholar[];
}

const EMPTY: SettingsForm = {
  heroTitle: "Sameer Sahasrabudhe",
  heroSubtitle: "Professor of Practice, IIT Gandhinagar",
  bio: "",
  profileImage: "",
  cvUrl: "",
  logoText: "1000brains",
  tagline: "",
  stats: { learners: 100000, blogVisits: 176181, yearsExperience: 25, phdScholars: 3 },
  socialLinks: { email: "", gmail: "", linkedin: "", twitter: "", facebook: "", instagram: "", scholar: "", youtube: "", blog: "" },
  phdScholars: [],
};

const STATS: { key: StatKey; label: string; hint: string }[] = [
  { key: "learners", label: "Learners taught", hint: "Total students across all courses and platforms." },
  { key: "blogVisits", label: "Blog visits", hint: "Updates by itself from the Blog Stats box on WordPress. This number shows only if WordPress can't be reached." },
  { key: "yearsExperience", label: "Years of experience", hint: "Counted from the start of your career." },
  { key: "phdScholars", label: "PhD scholars guided", hint: "A number. The scholars themselves are listed below." },
];

const SOCIAL: { key: SocialKey; label: string; example: string; hint?: string; type?: string }[] = [
  { key: "email", label: "Work email", example: "name@iitgn.ac.in", hint: "Shown on the About page and in the footer in coded form (name at iitgn dot ac dot in), so spam bots can't collect it.", type: "email" },
  { key: "gmail", label: "Personal email", example: "name@gmail.com", hint: "Shown under the work email, also in coded form.", type: "email" },
  { key: "linkedin", label: "LinkedIn", example: "https://www.linkedin.com/in/…" },
  { key: "scholar", label: "Google Scholar", example: "https://scholar.google.com/citations?user=…" },
  { key: "youtube", label: "YouTube", example: "https://www.youtube.com/@…" },
  { key: "blog", label: "Blog", example: "https://….blogspot.com" },
  { key: "twitter", label: "X (Twitter)", example: "https://x.com/…" },
  { key: "facebook", label: "Facebook", example: "https://www.facebook.com/…" },
  { key: "instagram", label: "Instagram", example: "https://www.instagram.com/…" },
];

export default function AdminSettingsPage() {
  const toast = useToast();
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [saved, setSaved] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        const next: SettingsForm = {
          heroTitle: data?.heroTitle || EMPTY.heroTitle,
          heroSubtitle: data?.heroSubtitle || EMPTY.heroSubtitle,
          bio: data?.bio || "",
          profileImage: data?.profileImage || "",
          cvUrl: data?.cvUrl || "",
          logoText: data?.logoText || EMPTY.logoText,
          tagline: data?.tagline || "",
          stats: { ...EMPTY.stats, ...data?.stats },
          socialLinks: { ...EMPTY.socialLinks, ...data?.socialLinks },
          phdScholars: (data?.phdScholars || []).map((p: Partial<Scholar>) => ({ name: p.name || "", institution: p.institution || "", topic: p.topic || "" })),
        };
        setForm(next);
        setSaved(JSON.stringify(next));
      })
      .catch(() => setError("Could not load the settings. Check the connection and reload the page."));
  }, []);

  // Jump to #contact when the dashboard links there.
  useEffect(() => {
    if (form && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [form === null]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = useMemo(() => !!form && JSON.stringify(form) !== saved, [form, saved]);
  useUnsavedWarning(dirty);

  if (!form) {
    return (
      <div>
        <Header />
        {error ? <Notice tone="error">{error}</Notice> : <SettingsSkeleton />}
      </div>
    );
  }

  const set = (patch: Partial<SettingsForm>) => setForm({ ...form, ...patch });
  const setScholar = (i: number, patch: Partial<Scholar>) => set({ phdScholars: form.phdScholars.map((p, j) => (j === i ? { ...p, ...patch } : p)) });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    try {
      // Scholars with no name are left out.
      const body = { ...form, phdScholars: form.phdScholars.filter((p) => p.name.trim()) };
      const res = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error || "Could not save the settings. Please try again.");
        return;
      }
      setForm(body);
      setSaved(JSON.stringify(body));
      toast("Settings saved. The site shows them now.");
    } catch {
      setError("Could not save. Check your internet connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      <Header />

      <div className="space-y-8">
        <Panel title="Profile" description="Your name, title, photo and story. Shown in the home page hero and on the About page." tape>
          <div className="space-y-5">
            <FieldRow>
              <Field label="Your name" required hint="The big name in the home page hero.">
                <TextInput value={form.heroTitle} onChange={(heroTitle) => set({ heroTitle })} required />
              </Field>
              <Field label="Title / position" hint="The line under your name." example="Professor of Practice, IIT Gandhinagar">
                <TextInput value={form.heroSubtitle} onChange={(heroSubtitle) => set({ heroSubtitle })} />
              </Field>
            </FieldRow>
            <RichTextArea id="bio" label="Biography" value={form.bio} onChange={(bio) => set({ bio })} rows={10} hint="The About page shows all of it; the home page shows its first sentence. Use short paragraphs." />
            <FieldRow>
              <ImageField label="Profile photo" value={form.profileImage} onChange={(profileImage) => set({ profileImage })} hint="A square or portrait photo works best. Shown on the About page." />
              <Field label="CV link" hint="A link to your CV as a PDF. The About page shows a CV button when this is set." example="https://…/cv.pdf">
                <TextInput type="url" value={form.cvUrl} onChange={(cvUrl) => set({ cvUrl })} placeholder="https://" />
              </Field>
            </FieldRow>
          </div>
        </Panel>

        <Panel title="Logo & tagline" description="The name in the menu bar and footer, and the short line that sums you up.">
          <FieldRow>
            <Field label="Logo text" required hint="Next to the logo, top left of every page." example="1000brains">
              <TextInput value={form.logoText} onChange={(logoText) => set({ logoText })} required />
            </Field>
            <Field label="Tagline" hint="Shown in the home page hero and the footer." example="10 traits, 1 digital identity">
              <TextInput value={form.tagline} onChange={(tagline) => set({ tagline })} />
            </Field>
          </FieldRow>
        </Panel>

        <Panel title="Impact numbers" description="The counters on the home page. Type whole numbers without commas; the site adds them.">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {STATS.map((s) => (
              <Field key={s.key} label={s.label} hint={s.hint}>
                <NumberInput min={0} value={form.stats[s.key]} onChange={(v) => set({ stats: { ...form.stats, [s.key]: Math.max(0, Math.round(v ?? 0)) } })} />
              </Field>
            ))}
          </div>
        </Panel>

        <Panel
          title="PhD scholars"
          description="Listed on the About page. The section is hidden until you add one. A scholar with no name is not saved."
          actions={
            <Button type="button" variant="outline" size="sm" onClick={() => set({ phdScholars: [...form.phdScholars, { name: "", institution: "", topic: "" }] })}>
              <Plus />
              Add scholar
            </Button>
          }
        >
          {form.phdScholars.length === 0 ? (
            <p className="rounded-lg border border-dashed border-ink/20 px-4 py-6 text-center text-sm text-muted">No scholars yet. Press “Add scholar” to list one.</p>
          ) : (
            <ol className="space-y-4">
              {form.phdScholars.map((s, i) => (
                <li key={i} className="rounded-lg border border-ink/10 bg-surface p-4 shadow-sm">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Scholar {i + 1}
                      {s.name && <span className="font-normal text-muted"> · {s.name}</span>}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove scholar ${i + 1}`}
                      title="Remove"
                      onClick={() => set({ phdScholars: form.phdScholars.filter((_, j) => j !== i) })}
                      className="hover:bg-red-500/10 hover:text-red-600"
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  <div className="space-y-4">
                    <FieldRow>
                      <Field label="Name" required>
                        <TextInput value={s.name} onChange={(name) => setScholar(i, { name })} required />
                      </Field>
                      <Field label="Institution" example="IIT Gandhinagar">
                        <TextInput value={s.institution} onChange={(institution) => setScholar(i, { institution })} />
                      </Field>
                    </FieldRow>
                    <Field label="Research topic">
                      <TextInput value={s.topic} onChange={(topic) => setScholar(i, { topic })} />
                    </Field>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <div id="contact" className="scroll-mt-24">
          <Panel title="Contact & social links" description="Shown on the About page and in the footer. Leave a box empty to hide that link. Paste the full address of each profile.">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {SOCIAL.map((s) => (
                <Field key={s.key} label={s.label} hint={s.hint} example={s.example}>
                  <TextInput
                    type={s.type ?? "url"}
                    value={form.socialLinks[s.key]}
                    onChange={(v) => set({ socialLinks: { ...form.socialLinks, [s.key]: v.trim() } })}
                    placeholder={s.type === "email" ? "" : "https://"}
                  />
                </Field>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* Save bar. On phones it only appears when there is something to save. */}
      <div
        className={cn(
          "sticky bottom-3 z-20 mt-8 flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 bg-paper/95 px-3 py-2.5 shadow-[0_8px_30px_var(--shadow-color)] backdrop-blur sm:bottom-4 sm:gap-3 sm:px-4 sm:py-3",
          !dirty && !error && "hidden sm:flex",
        )}
      >
        <p className="mr-auto text-sm" role={error ? "alert" : undefined}>
          {error ? (
            <span className="text-red-600 dark:text-red-400">{error}</span>
          ) : dirty ? (
            <span className="font-medium">
              <span className="sm:hidden">Unsaved changes</span>
              <span className="hidden sm:inline">You have unsaved changes.</span>
            </span>
          ) : (
            <span className="text-muted">Everything is saved.</span>
          )}
        </p>
        <Button type="button" variant="ghost" size="sm" disabled={!dirty || saving} onClick={() => setForm(JSON.parse(saved))}>
          Undo<span className="hidden sm:inline"> changes</span>
        </Button>
        <Button type="submit" disabled={!dirty || saving}>
          {saving && <Loader2 className="animate-spin" />}
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}

function Header() {
  return (
    <AdminPageHeader
      group="Setup"
      title="Profile & settings"
      description="Your name, photo and biography, the logo text, the impact numbers, PhD scholars and contact links. Changes show on the site as soon as you save."
      siteLink={{ label: "/about", href: "/about" }}
    />
  );
}
