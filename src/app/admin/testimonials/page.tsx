"use client";

import { MessageSquareQuote, Star } from "lucide-react";
import { CollectionManager, type CollectionConfig } from "@/components/admin/kit/CollectionManager";
import { Field, FieldRow, FormSection, TextInput } from "@/components/admin/kit/fields";
import RichTextArea from "@/components/admin/RichTextArea";
import { plainTextPreview } from "@/components/admin/kit/text";
import { cn } from "@/lib/utils";

interface TestimonialItem {
  _id: string;
  published?: boolean;
  name: string;
  role?: string;
  content: string;
  rating?: number;
}

interface Form {
  published: boolean;
  name: string;
  role: string;
  content: string;
  rating: number;
}

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Rating" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          onClick={() => onChange(n)}
          className="grid size-9 place-items-center rounded-md transition-colors hover:bg-amber-500/10"
        >
          <Star className={cn("size-6", n <= value ? "fill-amber-400 text-amber-500" : "text-ink/25")} />
        </button>
      ))}
    </div>
  );
}

const config: CollectionConfig<TestimonialItem, Form> = {
  api: "/api/testimonials",
  noun: "testimonial",
  icon: MessageSquareQuote,
  group: "Teaching & research",
  title: "Testimonials",
  description: "What learners and colleagues say. Each one is a sticky note in “Learner Voices” on the Global Classroom page.",
  siteLink: { label: "Global Classroom → Learner Voices", href: "/global-classroom" },
  emptyHint: "Add a quote from a learner, with their name and who they are.",
  blank: () => ({ published: true, name: "", role: "", content: "", rating: 5 }),
  toForm: (t) => ({ published: t.published !== false, name: t.name, role: t.role ?? "", content: t.content, rating: t.rating || 5 }),
  toPayload: (f) => ({ ...f }),
  validate: (f) => (f.content ? null : "Add what they said."),
  search: (t) => `${t.name} ${t.role} ${t.content}`,
  row: (t) => ({
    title: t.name,
    subtitle: plainTextPreview(t.content, 110),
    meta: [t.role, `${"★".repeat(Math.max(0, Math.min(5, t.rating ?? 0)))}`],
  }),
  form: ({ form, set }) => (
    <FormSection title="The quote">
      <RichTextArea id="testimonial-content" label="What they said" required hint="Their words, as they wrote them. Keep it to a few sentences." value={form.content} onChange={(content) => set({ content })} rows={5} />
      <FieldRow>
        <Field label="Their name" required example="Priya Sharma">
          <TextInput value={form.name} onChange={(name) => set({ name })} />
        </Field>
        <Field label="Who they are" required hint="Their role, or the course they took." example="Teacher, NPTEL learner">
          <TextInput value={form.role} onChange={(role) => set({ role })} />
        </Field>
      </FieldRow>
      <Field label="Rating" required hint="Shown as stars on the note.">
        <StarPicker value={form.rating} onChange={(rating) => set({ rating })} />
      </Field>
    </FormSection>
  ),
};

export default function AdminTestimonialsPage() {
  return <CollectionManager config={config} />;
}
