import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import type { IContactMessage } from "@/types";

export const CONTACT_LIMITS = { name: 100, email: 254, subject: 150, message: 5000 } as const;

const ContactSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true, maxlength: CONTACT_LIMITS.name },
    email: { type: String, required: true, trim: true, maxlength: CONTACT_LIMITS.email },
    // Not required: messages from before the subject field have none.
    subject: { type: String, trim: true, default: "", maxlength: CONTACT_LIMITS.subject },
    message: { type: String, required: true, trim: true, maxlength: CONTACT_LIMITS.message },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Same collection the old inline schema in /api/contact used ("contacts").
export const Contact = defineModel<IContactMessage>("Contact", ContactSchema);
export default Contact;
