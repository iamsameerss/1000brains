"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder } from "@tiptap/extensions";
import {
  Bold,
  Code2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
  Video as YoutubeIcon,
  Pilcrow,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { uploadImage } from "@/lib/upload-client";

interface RichTextAreaProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
  /** Approximate height of the writing area, in lines. */
  rows?: number;
  /** What this is and where it shows on the site. */
  hint?: React.ReactNode;
}

/** Links the editor may create: web, email, phone, or a path on this site. */
function normaliseLink(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(url) || /^\/(?!\/)/.test(url)) return url;
  if (/^[\w-]+(\.[\w-]+)+/.test(url)) return `https://${url}`;
  return null;
}

/**
 * WordPress-style visual editor for the admin. Stores HTML, which the server
 * sanitizes before saving (src/lib/sanitize.ts).
 */
export default function RichTextArea({
  id,
  label,
  value,
  onChange,
  placeholder = "Start writing…",
  required = false,
  rows = 6,
  hint,
}: RichTextAreaProps) {
  const [showSource, setShowSource] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image.configure({ inline: false }),
      Youtube.configure({ nocookie: true, width: 640, height: 360 }),
      TableKit.configure({ table: { resizable: false } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        id,
        "aria-label": label,
        class: "rich-text px-4 py-3 text-sm font-body text-foreground focus:outline-none",
        style: `min-height: ${Math.max(rows, 3) * 1.6}rem`,
      },
    },
    onUpdate: ({ editor }) => onChangeRef.current(editor.isEmpty ? "" : editor.getHTML()),
  });

  // Keep the editor in step when the value is replaced from outside
  // (e.g. a form that loads its data after the editor appears).
  useEffect(() => {
    if (!editor || editor.isFocused) return;
    const current = editor.isEmpty ? "" : editor.getHTML();
    if ((value || "") !== current) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  async function handleFile(file: File | undefined) {
    if (!file || !editor) return;
    setError("");
    setUploading(true);
    try {
      const url = await uploadImage(file);
      editor.chain().focus().setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, "") }).run();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-medium text-foreground">
        {label}
        {required ? (
          <span className="text-accent" aria-hidden>
            *
          </span>
        ) : (
          <span className="text-xs font-normal text-muted">(optional)</span>
        )}
      </label>
      {hint && <p className="text-xs leading-relaxed text-muted">{hint}</p>}

      <div className="overflow-hidden rounded-lg border border-border bg-surface transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
        {editor && (
          <Toolbar
            editor={editor}
            showSource={showSource}
            uploading={uploading}
            onToggleSource={() => setShowSource((s) => !s)}
            onPickImage={() => fileInput.current?.click()}
            onError={setError}
          />
        )}

        {showSource ? (
          <textarea
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              editor?.commands.setContent(e.target.value, { emitUpdate: false });
            }}
            spellCheck={false}
            className="w-full px-4 py-3 bg-transparent font-mono text-xs text-foreground focus:outline-none resize-y"
            style={{ minHeight: `${Math.max(rows, 3) * 1.6}rem` }}
            aria-label={`${label} (HTML)`}
          />
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>

      {/* Lets the browser's form validation enforce `required`. */}
      {required && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value.replace(/<[^>]*>/g, "").trim() || (/<(img|iframe)\b/.test(value) ? "media" : "")}
          onChange={() => {}}
          onFocus={() => editor?.commands.focus()}
          className="block w-full h-0 p-0 border-0 opacity-0 pointer-events-none"
        />
      )}

      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {error && <p className="text-xs text-red-600 dark:text-red-400 font-body">{error}</p>}
    </div>
  );
}

function Toolbar({
  editor,
  showSource,
  uploading,
  onToggleSource,
  onPickImage,
  onError,
}: {
  editor: Editor;
  showSource: boolean;
  uploading: boolean;
  onToggleSource: () => void;
  onPickImage: () => void;
  onError: (message: string) => void;
}) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      paragraph: e.isActive("paragraph"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      bulletList: e.isActive("bulletList"),
      orderedList: e.isActive("orderedList"),
      blockquote: e.isActive("blockquote"),
      link: e.isActive("link"),
      table: e.isActive("table"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  function addLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const input = window.prompt("Link address (https://…, mailto:…, or /page-on-this-site):", previous ?? "https://");
    if (input === null) return;
    if (input.trim() === "") {
      chain().extendMarkRange("link").unsetLink().run();
      return;
    }
    const href = normaliseLink(input);
    if (!href) {
      onError("That doesn't look like a valid link.");
      return;
    }
    onError("");
    chain().extendMarkRange("link").setLink({ href }).run();
  }

  function addImageByUrl() {
    const input = window.prompt("Image address (https://…):", "https://");
    if (!input) return;
    if (!/^https?:\/\//i.test(input.trim())) {
      onError("Image addresses must start with http:// or https://");
      return;
    }
    onError("");
    chain().setImage({ src: input.trim() }).run();
  }

  function addVideo() {
    const input = window.prompt("YouTube video link:", "https://www.youtube.com/watch?v=");
    if (!input) return;
    const ok = editor.chain().focus().setYoutubeVideo({ src: input.trim() }).run();
    onError(ok ? "" : "That isn't a YouTube link the editor recognises.");
  }

  const sourceOnly = showSource;

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-[var(--border)] bg-[var(--surface-alt)] px-1.5 py-1">
      <Btn title="Paragraph" active={state.paragraph} disabled={sourceOnly} onClick={() => chain().setParagraph().run()}>
        <Pilcrow />
      </Btn>
      <Btn title="Heading" active={state.h2} disabled={sourceOnly} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
        <Heading2 />
      </Btn>
      <Btn title="Subheading" active={state.h3} disabled={sourceOnly} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
        <Heading3 />
      </Btn>
      <Sep />
      <Btn title="Bold (Ctrl+B)" active={state.bold} disabled={sourceOnly} onClick={() => chain().toggleBold().run()}>
        <Bold />
      </Btn>
      <Btn title="Italic (Ctrl+I)" active={state.italic} disabled={sourceOnly} onClick={() => chain().toggleItalic().run()}>
        <Italic />
      </Btn>
      <Btn title="Underline (Ctrl+U)" active={state.underline} disabled={sourceOnly} onClick={() => chain().toggleUnderline().run()}>
        <UnderlineIcon />
      </Btn>
      <Btn title="Strikethrough" active={state.strike} disabled={sourceOnly} onClick={() => chain().toggleStrike().run()}>
        <Strikethrough />
      </Btn>
      <Sep />
      <Btn title="Bulleted list" active={state.bulletList} disabled={sourceOnly} onClick={() => chain().toggleBulletList().run()}>
        <List />
      </Btn>
      <Btn title="Numbered list" active={state.orderedList} disabled={sourceOnly} onClick={() => chain().toggleOrderedList().run()}>
        <ListOrdered />
      </Btn>
      <Btn title="Quote" active={state.blockquote} disabled={sourceOnly} onClick={() => chain().toggleBlockquote().run()}>
        <Quote />
      </Btn>
      <Btn title="Divider line" disabled={sourceOnly} onClick={() => chain().setHorizontalRule().run()}>
        <Minus />
      </Btn>
      <Sep />
      <Btn title="Add or edit link" active={state.link} disabled={sourceOnly} onClick={addLink}>
        <LinkIcon />
      </Btn>
      {state.link && (
        <Btn title="Remove link" disabled={sourceOnly} onClick={() => chain().extendMarkRange("link").unsetLink().run()}>
          <Unlink />
        </Btn>
      )}
      <Btn title="Upload image" disabled={sourceOnly || uploading} onClick={onPickImage}>
        {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
      </Btn>
      <button
        type="button"
        onClick={addImageByUrl}
        disabled={sourceOnly}
        title="Insert image from a link"
        className="px-1.5 py-1 rounded text-[10px] font-body text-muted hover:text-accent hover:bg-[var(--surface)] disabled:opacity-40 cursor-pointer"
      >
        URL
      </button>
      <Btn title="YouTube video" disabled={sourceOnly} onClick={addVideo}>
        <YoutubeIcon />
      </Btn>
      <Btn
        title="Insert table"
        active={state.table}
        disabled={sourceOnly}
        onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
      >
        <TableIcon />
      </Btn>
      {state.table && !sourceOnly && (
        <span className="flex items-center gap-0.5 text-[10px] font-body">
          <TextBtn onClick={() => chain().addRowAfter().run()}>+ row</TextBtn>
          <TextBtn onClick={() => chain().addColumnAfter().run()}>+ column</TextBtn>
          <TextBtn onClick={() => chain().deleteRow().run()}>− row</TextBtn>
          <TextBtn onClick={() => chain().deleteColumn().run()}>− column</TextBtn>
          <TextBtn onClick={() => chain().deleteTable().run()} danger>
            delete table
          </TextBtn>
        </span>
      )}
      <Sep />
      <Btn title="Undo" disabled={sourceOnly || !state.canUndo} onClick={() => chain().undo().run()}>
        <Undo2 />
      </Btn>
      <Btn title="Redo" disabled={sourceOnly || !state.canRedo} onClick={() => chain().redo().run()}>
        <Redo2 />
      </Btn>
      <span className="ml-auto" />
      <Btn title={showSource ? "Back to visual editor" : "Edit HTML"} active={showSource} onClick={onToggleSource}>
        <Code2 />
      </Btn>
    </div>
  );
}

function Btn({
  title,
  active,
  disabled,
  onClick,
  children,
}: {
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "w-7 h-7 rounded flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default [&>svg]:w-3.5 [&>svg]:h-3.5",
        active ? "bg-accent/15 text-accent" : "text-muted hover:text-accent hover:bg-[var(--surface)]"
      )}
    >
      {children}
    </button>
  );
}

function TextBtn({ onClick, children, danger }: { onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "px-1.5 py-1 rounded hover:bg-[var(--surface)] cursor-pointer",
        danger ? "text-red-500" : "text-muted hover:text-accent"
      )}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="w-px h-4 bg-[var(--border)] mx-1" />;
}
