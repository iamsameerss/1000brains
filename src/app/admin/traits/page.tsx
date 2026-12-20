"use client";

import { Brain } from "lucide-react";
import { CollectionManager, type CollectionConfig } from "@/components/admin/kit/CollectionManager";
import { Field, FormSection, IconPicker, SelectInput, TextArea, TextInput } from "@/components/admin/kit/fields";
import { plainTextPreview } from "@/components/admin/kit/text";
import DynamicIcon from "@/components/ui/DynamicIcon";

interface TraitItem {
  _id: string;
  name: string;
  description: string;
  icon: string;
  targetUrl: string;
  order?: number;
}

const DESTINATIONS: { value: string; label: string }[] = [
  { value: "/visual-narrative", label: "Visual Narrative" },
  { value: "/visual-narrative/films", label: "Visual Narrative → Films" },
  { value: "/visual-narrative/design", label: "Visual Narrative → Design" },
  { value: "/visual-narrative/3d", label: "Visual Narrative → 3D" },
  { value: "/visual-narrative/calligraphy", label: "Visual Narrative → Calligraphy" },
  { value: "/edtech-lab", label: "EdTech Lab" },
  { value: "/edtech-lab#research", label: "EdTech Lab → Research" },
  { value: "/global-classroom", label: "Global Classroom" },
  { value: "/interdisciplinary", label: "Interdisciplinary" },
  { value: "/interdisciplinary#percussion", label: "Interdisciplinary → Percussion" },
  { value: "/interdisciplinary#ideation", label: "Interdisciplinary → Ideation" },
  { value: "/interdisciplinary#talks", label: "Interdisciplinary → Talks" },
  { value: "/blog", label: "Blog" },
  { value: "/about", label: "About" },
  { value: "/", label: "Home" },
];

/** The choices, plus the trait's current link if it is not one of them, so it is never lost. */
const destinationsFor = (current: string) =>
  !current || DESTINATIONS.some((d) => d.value === current) ? DESTINATIONS : [{ value: current, label: `${current} (current link)` }, ...DESTINATIONS];

interface Form {
  name: string;
  description: string;
  icon: string;
  targetUrl: string;
  order: number;
}

const config: CollectionConfig<TraitItem, Form> = {
  api: "/api/traits",
  noun: "trait",
  icon: Brain,
  group: "Site pages",
  title: "Home traits",
  description: "The traits on the film strip of the home page. Tapping one opens a short note with a link to the page you choose here.",
  siteLink: { label: "Home → The 10 Traits", href: "/#traits" },
  publishable: false,
  reorder: true,
  addTo: "end",
  emptyHint: "Add a trait, or create the default ten under Import → Site setup.",
  blank: (items) => ({ name: "", description: "", icon: "Palette", targetUrl: "/visual-narrative", order: items.length }),
  toForm: (t) => ({ name: t.name, description: plainTextPreview(t.description, 2000), icon: t.icon, targetUrl: t.targetUrl, order: t.order ?? 0 }),
  toPayload: (f) => ({ ...f }),
  search: (t) => `${t.name} ${t.description}`,
  row: (t) => ({
    title: t.name,
    glyph: <DynamicIcon name={t.icon} className="size-6" />,
    subtitle: plainTextPreview(t.description, 110),
    meta: [`opens ${DESTINATIONS.find((d) => d.value === t.targetUrl)?.label ?? t.targetUrl}`],
  }),
  form: ({ form, set }) => (
    <FormSection title="The trait">
      <Field label="Name" required hint="One or two words." example="Calligrapher">
        <TextInput value={form.name} onChange={(name) => set({ name })} maxLength={40} />
      </Field>
      <Field label="Short description" required hint="One or two sentences, shown when someone opens the trait." example="Fine arts and the timeless discipline of the brush.">
        <TextArea value={form.description} onChange={(description) => set({ description })} rows={3} maxLength={400} />
      </Field>
      <Field label="Icon" required>
        <IconPicker value={form.icon} onChange={(icon) => set({ icon })} />
      </Field>
      <Field label="Links to" required hint="The page the “See the work” button opens.">
        <SelectInput value={form.targetUrl} onChange={(targetUrl) => set({ targetUrl })} options={destinationsFor(form.targetUrl)} />
      </Field>
    </FormSection>
  ),
};

export default function AdminTraitsPage() {
  return <CollectionManager config={config} />;
}
