import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ITrait } from "@/types";

const TraitSchema = new Schema<ITrait>(
  {
    name: { type: String, required: true },
    description: { type: String, required: true, set: sanitizeRichText },
    icon: { type: String, required: true },
    targetUrl: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Trait = defineModel<ITrait>("Trait", TraitSchema);
export default Trait;
