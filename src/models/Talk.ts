import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { slugPlugin } from "@/lib/slug";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ITalk } from "@/types";

const TalkSchema = new Schema<ITalk>(
  {
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ["keynote", "workshop", "panel", "guest-lecture"],
      required: true,
    },
    event: { type: String, required: true },
    venue: { type: String, default: "" },
    date: { type: Date, required: true },
    description: { type: String, default: "", set: sanitizeRichText },
    slidesUrl: { type: String },
    videoUrl: { type: String },
    featured: { type: Boolean, default: false },
    // Drafts are hidden from the public site until published.
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TalkSchema.plugin(slugPlugin);

export const Talk = defineModel<ITalk>("Talk", TalkSchema);
export default Talk;
