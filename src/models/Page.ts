import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { sanitizeRichText } from "@/lib/sanitize";
import type { IPage } from "@/types";

const PageSchema = new Schema<IPage>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      maxlength: 120,
    },
    excerpt: { type: String, default: "", trim: true, maxlength: 500 },
    content: { type: String, default: "", set: sanitizeRichText },
    // Pages start as drafts when imported; hidden until published.
    published: { type: Boolean, default: true },
    source: {
      wpId: { type: Number },
      link: { type: String },
    },
  },
  { timestamps: true }
);

export const Page = defineModel<IPage>("Page", PageSchema);
export default Page;
