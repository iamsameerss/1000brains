import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { slugPlugin } from "@/lib/slug";
import { sanitizeRichText } from "@/lib/sanitize";
import type { IResearch } from "@/types";

const ResearchSchema = new Schema<IResearch>(
  {
    title: { type: String, required: true },
    authors: [{ type: String }],
    journal: { type: String, required: true },
    year: { type: Number, required: true },
    abstract: { type: String, default: "", set: sanitizeRichText },
    doi: { type: String },
    pdfUrl: { type: String },
    tags: [{ type: String }],
    status: {
      type: String,
      enum: ["published", "in-progress", "funded"],
      default: "published",
    },
    fundingSource: { type: String },
    // Drafts are hidden from the public site until published.
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ResearchSchema.plugin(slugPlugin);

export const Research = defineModel<IResearch>("Research", ResearchSchema);
export default Research;
