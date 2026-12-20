"use client";

import { Film } from "lucide-react";
import { CollectionManager, type CollectionConfig } from "@/components/admin/kit/CollectionManager";
import { ChoiceInput, Field, FieldRow, FormSection, NumberInput, TagInput, TextInput } from "@/components/admin/kit/fields";
import RichTextArea from "@/components/admin/RichTextArea";
import ImageField from "@/components/admin/ImageField";

interface FilmItem {
  _id: string;
  published?: boolean;
  slug?: string;
  title: string;
  subtitle?: string;
  description?: string;
  category: string;
  year?: number | null;
  awards: string[];
  thumbnail?: string;
  videoUrl?: string;
}

const CATEGORIES = [
  { value: "documentary", label: "Documentary" },
  { value: "educational", label: "Educational" },
  { value: "short", label: "Short film" },
] as const;

type Form = Omit<FilmItem, "_id" | "slug"> & { published: boolean };

const config: CollectionConfig<FilmItem, Form> = {
  api: "/api/films",
  noun: "film",
  icon: Film,
  group: "Portfolio",
  title: "Films",
  description: "Every film in the Films Archive. Each one gets a card in the archive and a page of its own with the video.",
  siteLink: { label: "Visual Narrative → Films", href: "/visual-narrative/films" },
  itemLink: (f) => (f.slug ? `/visual-narrative/films/${f.slug}` : undefined),
  emptyHint: "Add a film with its title, a picture for the card and a YouTube link.",
  blank: () => ({ published: true, title: "", subtitle: "", description: "", category: "documentary", year: new Date().getFullYear(), awards: [], thumbnail: "", videoUrl: "" }),
  toForm: (f) => ({
    published: f.published !== false,
    title: f.title,
    subtitle: f.subtitle ?? "",
    description: f.description ?? "",
    category: f.category,
    year: f.year ?? null,
    awards: f.awards ?? [],
    thumbnail: f.thumbnail ?? "",
    videoUrl: f.videoUrl ?? "",
  }),
  toPayload: (f) => ({ ...f, year: f.year || null }),
  validate: (f) => (f.description ? null : "Add a description of the film."),
  search: (f) => `${f.title} ${f.subtitle} ${f.category} ${f.year ?? ""}`,
  row: (f) => ({
    title: f.title,
    subtitle: f.subtitle,
    image: f.thumbnail ?? "",
    meta: [CATEGORIES.find((c) => c.value === f.category)?.label, f.year ? String(f.year) : null, f.awards?.length ? `${f.awards.length} award${f.awards.length === 1 ? "" : "s"}` : null, f.videoUrl ? "video" : null],
  }),
  filters: { label: "Type", options: [...CATEGORIES], test: (f, v) => f.category === v },
  form: ({ form, set }) => (
    <>
      <FormSection title="About the film">
        <Field label="Title" required hint="The film's name, as it appears on its card and page." example="Fun with science">
          <TextInput value={form.title} onChange={(title) => set({ title })} maxLength={200} />
        </Field>
        <Field label="Credit line" hint="One short line under the title: who it was made for or with." example="Produced by eOutreach project, IIT Bombay">
          <TextInput value={form.subtitle ?? ""} onChange={(subtitle) => set({ subtitle })} />
        </Field>
        <FieldRow>
          <Field label="Type of film" required>
            <ChoiceInput value={form.category} onChange={(category) => set({ category })} options={CATEGORIES} />
          </Field>
          <Field label="Year" hint="Leave empty if you don't know it." example="2019">
            <NumberInput value={form.year} onChange={(year) => set({ year })} min={1900} max={2100} />
          </Field>
        </FieldRow>
        <RichTextArea
          id="film-description"
          label="Description"
          required
          hint="What the film is about, and the credits. The first lines show on the card; all of it shows on the film's page."
          value={form.description ?? ""}
          onChange={(description) => set({ description })}
          rows={8}
        />
      </FormSection>

      <FormSection title="Picture & video">
        <ImageField label="Card picture" hint="Shown on the film's card and before the video plays. A still from the film works well." value={form.thumbnail ?? ""} onChange={(thumbnail) => set({ thumbnail })} />
        <Field label="Video link" hint="A YouTube link. The video plays on the film's page." example="https://www.youtube.com/watch?v=…">
          <TextInput type="url" value={form.videoUrl ?? ""} onChange={(videoUrl) => set({ videoUrl })} />
        </Field>
      </FormSection>

      <FormSection title="Awards">
        <Field label="Awards and festivals" hint="One per entry: type it and press Enter. Each shows as a badge on the card.">
          <TagInput value={form.awards} onChange={(awards) => set({ awards })} separators={/\n/} placeholder="e.g. Winner, UNPFA-Laadli Award '08 — then Enter" />
        </Field>
      </FormSection>
    </>
  ),
};

export default function AdminFilmsPage() {
  return <CollectionManager config={config} />;
}
