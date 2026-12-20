"use client";

import { Mic } from "lucide-react";
import { CollectionManager, type CollectionConfig } from "@/components/admin/kit/CollectionManager";
import { ChoiceInput, Field, FieldRow, FormSection, TextInput } from "@/components/admin/kit/fields";
import RichTextArea from "@/components/admin/RichTextArea";
import { formatTalkDate, itemPath } from "@/lib/items";

interface TalkItem {
  _id: string;
  published?: boolean;
  slug?: string;
  title: string;
  type: string;
  event: string;
  venue?: string;
  date: string;
  description?: string;
  slidesUrl?: string;
  videoUrl?: string;
}

const TYPES = [
  { value: "keynote", label: "Keynote" },
  { value: "workshop", label: "Workshop" },
  { value: "panel", label: "Panel" },
  { value: "guest-lecture", label: "Guest lecture" },
] as const;

interface Form {
  published: boolean;
  title: string;
  type: string;
  event: string;
  venue: string;
  /** yyyy-mm-dd, from the date picker. */
  date: string;
  description: string;
  slidesUrl: string;
  videoUrl: string;
}

const config: CollectionConfig<TalkItem, Form> = {
  api: "/api/talks",
  noun: "talk",
  icon: Mic,
  group: "Teaching & research",
  title: "Talks",
  description: "Keynotes, workshops, panels and guest lectures. Newest first, each as a ticket under “Speaking & Workshops” on the Interdisciplinary page.",
  siteLink: { label: "Interdisciplinary → Talks", href: "/interdisciplinary#talks" },
  itemLink: (t) => itemPath.talk(t.slug),
  emptyHint: "Add a talk with the event it was part of and when it happened.",
  blank: () => ({ published: true, title: "", type: "keynote", event: "", venue: "", date: "", description: "", slidesUrl: "", videoUrl: "" }),
  toForm: (t) => ({
    published: t.published !== false,
    title: t.title,
    type: t.type,
    event: t.event,
    venue: t.venue ?? "",
    date: t.date ? t.date.slice(0, 10) : "",
    description: t.description ?? "",
    slidesUrl: t.slidesUrl ?? "",
    videoUrl: t.videoUrl ?? "",
  }),
  toPayload: (f) => ({ ...f }),
  search: (t) => `${t.title} ${t.event} ${t.venue} ${t.type}`,
  row: (t) => ({
    title: t.title,
    subtitle: [t.event, t.venue].filter(Boolean).join(" · "),
    meta: [TYPES.find((x) => x.value === t.type)?.label, t.date ? formatTalkDate(t.date) : null, t.slidesUrl ? "slides" : null, t.videoUrl ? "video" : null],
  }),
  filters: { label: "Type", options: [...TYPES], test: (t, v) => t.type === v },
  form: ({ form, set }) => (
    <>
      <FormSection title="The talk">
        <Field label="Title of the talk" required example="AI in education">
          <TextInput value={form.title} onChange={(title) => set({ title })} maxLength={200} />
        </Field>
        <Field label="Kind of talk" required hint="Shown as a stamp on the ticket.">
          <ChoiceInput value={form.type} onChange={(type) => set({ type })} options={TYPES} />
        </Field>
        <Field label="Event" required hint="The programme, conference or occasion it was part of." example="Keynote at FDP, EMRC Jodhpur">
          <TextInput value={form.event} onChange={(event) => set({ event })} />
        </Field>
        <FieldRow>
          <Field label="Date" required hint="Only the month and year are shown on the site; pick any day in that month.">
            <TextInput type="date" value={form.date} onChange={(date) => set({ date })} />
          </Field>
          <Field label="Venue" hint="City or institution." example="IIT Gandhinagar">
            <TextInput value={form.venue} onChange={(venue) => set({ venue })} />
          </Field>
        </FieldRow>
        <RichTextArea id="talk-description" label="Description" hint="What the talk was about. The start shows on the ticket; all of it on the talk's page." value={form.description} onChange={(description) => set({ description })} rows={6} />
      </FormSection>
      <FormSection title="Slides & recording" description="Add these and buttons for them appear on the ticket and the talk's page.">
        <FieldRow>
          <Field label="Slides link" example="https://www.slideshare.net/…">
            <TextInput type="url" value={form.slidesUrl} onChange={(slidesUrl) => set({ slidesUrl })} />
          </Field>
          <Field label="Video link" hint="A YouTube link plays on the talk's page." example="https://youtu.be/…">
            <TextInput type="url" value={form.videoUrl} onChange={(videoUrl) => set({ videoUrl })} />
          </Field>
        </FieldRow>
      </FormSection>
    </>
  ),
};

export default function AdminTalksPage() {
  return <CollectionManager config={config} />;
}
