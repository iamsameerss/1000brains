import { Schema, model, models } from "mongoose";
import { sanitizeRichText } from "@/lib/sanitize";
import type { IProject } from "@/types";

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true, set: sanitizeRichText },
    category: {
      type: String,
      enum: ["3d-visualization", "calligraphy", "design"],
      required: true,
    },
    images: [{ type: String }],
    tools: [{ type: String }],
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    // Drafts are hidden from the public site until published.
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Project =
  models.Project || model<IProject>("Project", ProjectSchema);
export default Project;
