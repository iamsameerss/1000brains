"use client";

import { Menu } from "lucide-react";
import { CollectionManager, type CollectionConfig } from "@/components/admin/kit/CollectionManager";
import { Field, FormSection, Switch, TextInput } from "@/components/admin/kit/fields";

interface NavItem {
  _id: string;
  label: string;
  href: string;
  hint?: string;
  order?: number;
  active?: boolean;
}

interface Form {
  label: string;
  href: string;
  hint: string;
  order: number;
  active: boolean;
}

const config: CollectionConfig<NavItem, Form> = {
  api: "/api/navigation",
  noun: "menu link",
  icon: Menu,
  group: "Site pages",
  title: "Menu",
  description: "The links in the top menu of every page, and in the footer. Hidden links stay here but are not shown.",
  publishable: false,
  reorder: true,
  addTo: "end",
  emptyHint: "With no links here the site shows its built-in menu. Add links, or create the default menu under Import → Site setup.",
  blank: (items) => ({ label: "", href: "/", hint: "", order: items.length, active: true }),
  toForm: (n) => ({ label: n.label, href: n.href, hint: n.hint ?? "", order: n.order ?? 0, active: n.active !== false }),
  toPayload: (f) => ({ ...f }),
  validate: (f) => (/^\/(?!\/)/.test(f.href.trim()) || /^https?:\/\//i.test(f.href.trim()) ? null : "The address must start with / (a page on this site) or https:// (another website)."),
  search: (n) => `${n.label} ${n.href}`,
  row: (n) => ({ title: n.label, subtitle: n.hint ? `${n.href} · ${n.hint}` : n.href, meta: [n.active === false ? "hidden" : "shown"] }),
  form: ({ form, set }) => (
    <FormSection title="The link">
      <Field label="Text in the menu" required hint="Keep it short: one or two words." example="Publications">
        <TextInput value={form.label} onChange={(label) => set({ label })} maxLength={60} />
      </Field>
      <Field label="Small words under it" hint="Says what the page holds. Shown in the phone menu and on wide screens. Leave empty for none." example="films, design, 3D">
        <TextInput value={form.hint} onChange={(hint) => set({ hint })} maxLength={40} />
      </Field>
      <Field
        label="Where it goes"
        required
        hint={
          <>
            A page on this site starts with <span className="font-mono">/</span>, such as <span className="font-mono">/about</span> or an extra page{" "}
            <span className="font-mono">/pages/publications</span>. Another website starts with <span className="font-mono">https://</span>.
          </>
        }
      >
        <TextInput value={form.href} onChange={(href) => set({ href })} placeholder="/about" />
      </Field>
      <Switch checked={form.active} onChange={(active) => set({ active })} label={form.active ? "Shown in the menu" : "Hidden from the menu"} description="Hide a link without deleting it." />
    </FormSection>
  ),
};

export default function AdminNavigationPage() {
  return <CollectionManager config={config} />;
}
