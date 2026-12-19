import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { slugPlugin } from "@/lib/slug";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ICourse } from "@/types";

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true },
    platform: {
      type: String,
      enum: ["SWAYAM", "NPTEL", "IITBombayX", "edX", "other"],
      required: true,
    },
    enrollments: { type: Number, default: 0 },
    description: { type: String, required: true, set: sanitizeRichText },
    url: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    // Drafts are hidden from the public site until published.
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

CourseSchema.plugin(slugPlugin);

export const Course = defineModel<ICourse>("Course", CourseSchema);
export default Course;
