import { Schema, model, models } from "mongoose";
import type { PageBlocks } from "@/lib/page-content";

export interface IPageContent {
  page: string;
  blocks: PageBlocks;
}

/**
 * Edited text blocks of one public page (see src/lib/page-content.ts).
 * `blocks` is validated and sanitized by the API before it is saved.
 */
const PageContentSchema = new Schema<IPageContent>(
  {
    page: { type: String, required: true, unique: true },
    blocks: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

export const PageContent = models.PageContent || model<IPageContent>("PageContent", PageContentSchema);
export default PageContent;
