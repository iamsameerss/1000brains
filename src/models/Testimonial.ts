import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ITestimonial } from "@/types";

const TestimonialSchema = new Schema<ITestimonial>(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    content: { type: String, required: true, set: sanitizeRichText },
    avatar: { type: String },
    rating: { type: Number, min: 1, max: 5 },
    courseName: { type: String },
    featured: { type: Boolean, default: false },
    // Drafts are hidden from the public site until published.
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Testimonial = defineModel<ITestimonial>("Testimonial", TestimonialSchema);
export default Testimonial;
