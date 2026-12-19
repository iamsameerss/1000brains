import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ISiteSettings } from "@/types";

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    bio: { type: String, required: true, set: sanitizeRichText },
    tagline: { type: String, required: true },
    profileImage: { type: String, default: "" },
    heroTitle: { type: String, default: "Sameer Sahasrabudhe" },
    heroSubtitle: { type: String, default: "Professor of Practice, IIT Gandhinagar" },
    logoText: { type: String, default: "1000brains" },
    stats: {
      learners: { type: Number, default: 100000 },
      blogVisits: { type: Number, default: 176181 },
      yearsExperience: { type: Number, default: 25 },
      phdScholars: { type: Number, default: 3 },
    },
    socialLinks: {
      linkedin: { type: String },
      twitter: { type: String },
      youtube: { type: String },
      blog: { type: String },
      email: { type: String, required: true },
      gmail: { type: String },
      facebook: { type: String },
      instagram: { type: String },
      scholar: { type: String },
    },
    cvUrl: { type: String, default: "" },
    phdScholars: [
      {
        name: { type: String, required: true },
        institution: { type: String, required: true },
        topic: { type: String },
      },
    ],
  },
  { timestamps: true }
);

export const SiteSettings = defineModel<ISiteSettings>("SiteSettings", SiteSettingsSchema);
export default SiteSettings;
