"use client";

import { Palette } from "lucide-react";
import { CollectionManager, type CollectionConfig } from "@/components/admin/kit/CollectionManager";
import { ChoiceInput, Field, FormSection, TagInput, TextInput } from "@/components/admin/kit/fields";
import RichTextArea from "@/components/admin/RichTextArea";
import { ImageListField } from "@/components/admin/ImageField";
import { tabForCategory } from "@/app/visual-narrative/tabs";
import type { IProject } from "@/types";

interface ProjectItem {
  _id: string;
  published?: boolean;
  slug?: string;
  title: string;
  category: IProject["category"];
  description?: string;
  tools: string[];
  images?: string[];
}

const CATEGORIES = [
  { value: "design", label: "Design & Animation" },
  { value: "3d-visualization", label: "3D Visualization" },
  { value: "calligraphy", label: "Calligraphy" },
] as const;

interface Form {
  published: boolean;
  title: string;
  category: IProject["category"];
  description: string;
  tools: string[];
  images: string[];
}

const config: CollectionConfig<ProjectItem, Form> = {
  api: "/api/projects",
  noun: "project",
  icon: Palette,
  group: "Portfolio",
  title: "Projects",
  description: "Design, 3D and calligraphy work. The type decides which tab of Visual Narrative it appears under.",
  siteLink: { label: "Visual Narrative", href: "/visual-narrative/design" },
  itemLink: (p) => (p.slug ? `/visual-narrative/${tabForCategory(p.category)}/${p.slug}` : undefined),
  emptyHint: "Add a piece of design, 3D or calligraphy work with a few pictures of it.",
  blank: () => ({ published: true, title: "", category: "design", description: "", tools: [], images: [] }),
  toForm: (p) => ({
    published: p.published !== false,
    title: p.title,
    category: p.category,
    description: p.description ?? "",
    tools: p.tools ?? [],
    images: p.images ?? [],
  }),
  toPayload: (f) => ({ ...f }),
  validate: (f) => (f.description ? null : "Add a description of the work."),
  search: (p) => `${p.title} ${p.category} ${(p.tools ?? []).join(" ")}`,
  row: (p) => ({
    title: p.title,
    image: p.images?.[0] ?? "",
    meta: [CATEGORIES.find((c) => c.value === p.category)?.label, p.images?.length ? `${p.images.length} picture${p.images.length === 1 ? "" : "s"}` : null, ...(p.tools ?? []).slice(0, 3)],
  }),
  filters: { label: "Type", options: [...CATEGORIES], test: (p, v) => p.category === v },
  form: ({ form, set }) => (
    <>
      <FormSection title="The work">
        <Field label="Title" required hint="Its name, shown under the picture and on its page." example="Jantar Mantar walkthrough">
          <TextInput value={form.title} onChange={(title) => set({ title })} maxLength={200} />
        </Field>
        <Field label="Type of work" required hint="Decides the tab it appears under on Visual Narrative.">
          <ChoiceInput value={form.category} onChange={(category) => set({ category })} options={CATEGORIES} />
        </Field>
        <RichTextArea
          id="project-description"
          label="Description"
          required
          hint="What it is, who it was for and how it was made. Shown on the project's page."
          value={form.description}
          onChange={(description) => set({ description })}
          rows={7}
        />
        <Field label="Tools used" hint="Type each one and press Enter. Shown in small print under the picture." example="Blender, Photoshop">
          <TagInput value={form.tools} onChange={(tools) => set({ tools })} placeholder="e.g. Blender — then Enter" />
        </Field>
      </FormSection>

      <FormSection title="Pictures">
        <ImageListField
          label="Pictures of the work"
          value={form.images}
          onChange={(images) => set({ images })}
          hint="The first picture is the cover in the grid. All of them show on the project's page, in this order."
        />
      </FormSection>
    </>
  ),
};

export default function AdminProjectsPage() {
  return <CollectionManager config={config} />;
}
