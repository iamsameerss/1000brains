"use client";

import { BookOpen } from "lucide-react";
import { CollectionManager, type CollectionConfig } from "@/components/admin/kit/CollectionManager";
import { ChoiceInput, Field, FieldRow, FormSection, NumberInput, TextInput } from "@/components/admin/kit/fields";
import RichTextArea from "@/components/admin/RichTextArea";
import ImageField from "@/components/admin/ImageField";
import { itemPath } from "@/lib/items";
import { formatNumber } from "@/lib/utils";

interface CourseItem {
  _id: string;
  published?: boolean;
  slug?: string;
  title: string;
  platform: string;
  enrollments: number;
  description?: string;
  url?: string;
  thumbnail?: string;
}

const PLATFORMS = [
  { value: "NPTEL", label: "NPTEL" },
  { value: "SWAYAM", label: "SWAYAM" },
  { value: "IITBombayX", label: "IITBombayX" },
  { value: "edX", label: "edX" },
  { value: "other", label: "Other / in person" },
] as const;

interface Form {
  published: boolean;
  title: string;
  platform: string;
  enrollments: number | null;
  description: string;
  url: string;
  thumbnail: string;
}

const config: CollectionConfig<CourseItem, Form> = {
  api: "/api/courses",
  noun: "course",
  icon: BookOpen,
  group: "Teaching & research",
  title: "Courses",
  description: "MOOCs and other courses. Each one is a lesson card on the Global Classroom page and has its own page.",
  siteLink: { label: "Global Classroom → MOOCs", href: "/global-classroom#courses" },
  itemLink: (c) => itemPath.course(c.slug),
  emptyHint: "Add a course with its platform, a short description and the link where people can join.",
  blank: () => ({ published: true, title: "", platform: "NPTEL", enrollments: null, description: "", url: "", thumbnail: "" }),
  toForm: (c) => ({
    published: c.published !== false,
    title: c.title,
    platform: c.platform,
    enrollments: c.enrollments || null,
    description: c.description ?? "",
    url: c.url ?? "",
    thumbnail: c.thumbnail ?? "",
  }),
  toPayload: (f) => ({ ...f, enrollments: f.enrollments ?? 0 }),
  validate: (f) => (f.description ? null : "Add a description of the course."),
  search: (c) => `${c.title} ${c.platform}`,
  row: (c) => ({
    title: c.title,
    image: c.thumbnail || undefined,
    meta: [c.platform === "other" ? "Other" : c.platform, c.enrollments ? `${formatNumber(c.enrollments)} enrolled` : null, c.url && c.url !== "#" ? "has link" : null],
  }),
  filters: { label: "Platform", options: [...PLATFORMS], test: (c, v) => c.platform === v },
  form: ({ form, set }) => (
    <>
      <FormSection title="The course">
        <Field label="Course title" required example="Designing Learner Centric MOOCs">
          <TextInput value={form.title} onChange={(title) => set({ title })} maxLength={200} />
        </Field>
        <Field label="Platform" required hint="Where the course runs. Shown as a stamp on the card.">
          <ChoiceInput value={form.platform} onChange={(platform) => set({ platform })} options={PLATFORMS} />
        </Field>
        <FieldRow>
          <Field label="Learners enrolled" hint="A rough total is fine. Leave empty to hide the number." example="12000">
            <NumberInput value={form.enrollments} onChange={(enrollments) => set({ enrollments })} min={0} />
          </Field>
          <Field label="Link to the course" hint="Where people can join or watch it." example="https://onlinecourses.nptel.ac.in/…">
            <TextInput type="url" value={form.url} onChange={(url) => set({ url })} />
          </Field>
        </FieldRow>
        <RichTextArea
          id="course-description"
          label="Description"
          required
          hint="When and where it ran, and what learners do in it."
          value={form.description}
          onChange={(description) => set({ description })}
          rows={6}
        />
      </FormSection>
      <FormSection title="Picture">
        <ImageField label="Course picture" hint="Shown on the lesson card and the course's page. A slide or banner from the course works well." value={form.thumbnail} onChange={(thumbnail) => set({ thumbnail })} />
      </FormSection>
    </>
  ),
};

export default function AdminCoursesPage() {
  return <CollectionManager config={config} />;
}
