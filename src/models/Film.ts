import { Schema, model, models } from "mongoose";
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
    year: { type: Number, required: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    // Drafts are hidden from the public site until published.
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Film = models.Film || model<IFilm>("Film", FilmSchema);
export default Film;
