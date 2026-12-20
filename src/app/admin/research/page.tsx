"use client";

import { FileText } from "lucide-react";
import { CollectionManager, type CollectionConfig } from "@/components/admin/kit/CollectionManager";
import { ChoiceInput, Field, FieldRow, FormSection, NumberInput, TagInput, TextInput } from "@/components/admin/kit/fields";
import RichTextArea from "@/components/admin/RichTextArea";
import { itemPath } from "@/lib/items";

interface PaperItem {
  _id: string;
  published?: boolean;
  slug?: string;
  title: string;
  authors: string[];
  journal: string;
  year: number;
  abstract?: string;
  doi?: string;
  pdfUrl?: string;
  tags: string[];
  status: string;
  fundingSource?: string;
}

const STATUSES = [
  { value: "published", label: "Published paper" },
  { value: "in-progress", label: "In progress" },
  { value: "funded", label: "Funded project" },
] as const;

interface Form {
  published: boolean;
  title: string;
  authors: string[];
  journal: string;
  year: number | null;
  abstract: string;
  doi: string;
  pdfUrl: string;
  tags: string[];
  status: string;
  fundingSource: string;
}

const config: CollectionConfig<PaperItem, Form> = {
  api: "/api/research",
  noun: "paper",
  icon: FileText,
  group: "Teaching & research",
  title: "Research papers",
  description: "Papers, ongoing work and funded projects. Newest years come first in the Live Research Feed on the EdTech Lab page.",
  siteLink: { label: "EdTech Lab → Research", href: "/edtech-lab#research" },
  itemLink: (p) => itemPath.paper(p.slug),
  emptyHint: "Add a paper with its authors, where it was published and the year.",
  editorTip: "“Live/Draft” at the bottom decides if it shows on the site. “Status” below is about the research itself: published, in progress or funded.",
  blank: () => ({ published: true, title: "", authors: [], journal: "", year: new Date().getFullYear(), abstract: "", doi: "", pdfUrl: "", tags: [], status: "published", fundingSource: "" }),
  toForm: (p) => ({
    published: p.published !== false,
    title: p.title,
    authors: p.authors ?? [],
    journal: p.journal ?? "",
    year: p.year ?? null,
    abstract: p.abstract ?? "",
    doi: p.doi ?? "",
    pdfUrl: p.pdfUrl ?? "",
    tags: p.tags ?? [],
    status: p.status,
    fundingSource: p.fundingSource ?? "",
  }),
  toPayload: (f) => ({ ...f, fundingSource: f.status === "funded" ? f.fundingSource : f.fundingSource || undefined }),
  search: (p) => `${p.title} ${p.authors.join(" ")} ${p.journal} ${p.year} ${p.tags.join(" ")}`,
  row: (p) => ({
    title: p.title,
    subtitle: [p.authors.join(", "), p.journal].filter(Boolean).join(" · "),
    meta: [String(p.year), STATUSES.find((s) => s.value === p.status)?.label, p.status === "funded" ? p.fundingSource : null, p.pdfUrl || p.doi ? "has link" : null],
  }),
  filters: { label: "Status", options: [...STATUSES], test: (p, v) => p.status === v },
  form: ({ form, set }) => (
    <>
      <FormSection title="The paper">
        <Field label="Title" required example="Gamified practice using LCM-Wordle for engaging MOOC learners">
          <TextInput value={form.title} onChange={(title) => set({ title })} maxLength={300} />
        </Field>
        <Field label="Authors" hint="Type each name and press Enter, in the order they appear on the paper." example="Sahasrabudhe, S.">
          <TagInput value={form.authors} onChange={(authors) => set({ authors })} placeholder="e.g. Sahasrabudhe, S. — then Enter" separators={/\n|;/} />
        </Field>
        <FieldRow>
          <Field label="Journal or conference" required example="T4E 2024, Springer">
            <TextInput value={form.journal} onChange={(journal) => set({ journal })} />
          </Field>
          <Field label="Year" required example="2024">
            <NumberInput value={form.year} onChange={(year) => set({ year })} min={1950} max={2100} />
          </Field>
        </FieldRow>
        <Field label="Status" required hint="Shown as a stamp on the paper's folder.">
          <ChoiceInput value={form.status} onChange={(status) => set({ status })} options={STATUSES} />
        </Field>
        {form.status === "funded" && (
          <Field label="Funded by" required hint="Shown as “Funded · …” on the stamp." example="ICSSR">
            <TextInput value={form.fundingSource} onChange={(fundingSource) => set({ fundingSource })} />
          </Field>
        )}
        <RichTextArea id="paper-abstract" label="Abstract" hint="A short summary. The start shows on the folder; all of it on the paper's page." value={form.abstract} onChange={(abstract) => set({ abstract })} rows={6} />
      </FormSection>

      <FormSection title="Where to read it" description="Add one of these and a “read paper” link appears. The PDF/web link is used first.">
        <FieldRow>
          <Field label="PDF or web link" example="https://…/paper.pdf">
            <TextInput type="url" value={form.pdfUrl} onChange={(pdfUrl) => set({ pdfUrl })} />
          </Field>
          <Field label="DOI" example="10.1007/978-3-031-…">
            <TextInput value={form.doi} onChange={(doi) => set({ doi })} />
          </Field>
        </FieldRow>
        <Field label="Tags" hint="Type each one and press Enter. Shown as #tags." example="Journal, MOOC">
          <TagInput value={form.tags} onChange={(tags) => set({ tags })} placeholder="e.g. Conference — then Enter" />
        </Field>
      </FormSection>
    </>
  ),
};

export default function AdminResearchPage() {
  return <CollectionManager config={config} />;
}
