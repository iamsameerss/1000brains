import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { slugPlugin } from "@/lib/slug";
import { sanitizeRichText } from "@/lib/sanitize";
import type { IFilm } from "@/types";

const FilmSchema = new Schema<IFilm>(
  {
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    description: { type: String, required: true, set: sanitizeRichText },
    category: {
      type: String,
      enum: ["documentary", "educational", "short"],
      required: true,
    },
    thumbnail: { type: String, default: "" },
    videoUrl: { type: String },
    awards: [{ type: String }],
    // Optional: some archive films have no known release year.
    year: { type: Number, min: 1900, max: 2100 },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    // Drafts are hidden from the public site until published.
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

FilmSchema.plugin(slugPlugin);

export const Film = defineModel<IFilm>("Film", FilmSchema);
export default Film;
