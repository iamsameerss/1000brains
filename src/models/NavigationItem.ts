import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import type { INavigationItem } from "@/types";

const NavigationItemSchema = new Schema<INavigationItem>(
  {
    label: { type: String, required: true },
    href: { type: String, required: true },
    hint: { type: String, default: "" },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const NavigationItem = defineModel<INavigationItem>("NavigationItem", NavigationItemSchema);
export default NavigationItem;
