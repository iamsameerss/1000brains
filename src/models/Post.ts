import { Schema } from "mongoose";
import { defineModel } from "@/lib/model";
import { slugPlugin } from "@/lib/slug";
import { sanitizeRichText } from "@/lib/sanitize";
import { plainText } from "@/lib/text";
import type { IPost } from "@/types";

const PostSchema = new Schema<IPost>(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    excerpt: { type: String, default: "", trim: true, maxlength: 1000 },
    content: { type: String, default: "", set: sanitizeRichText },
    date: { type: Date, default: Date.now },
    coverImage: { type: String, default: "" },
    // Drafts are hidden from the public site until published.
    published: { type: Boolean, default: true },
    source: {
      wpId: { type: Number },
      link: { type: String },
    },
  },
  { timestamps: true }
);

PostSchema.index({ date: -1 });

/** The first image in a post's HTML, used as its cover when none is chosen. */
export const firstImage = (html: string) => html.match(/<img\b[^>]*?\ssrc="(https?:\/\/[^"]+)"/i)?.[1] ?? "";

// A post without a summary or cover gets them from its content.
PostSchema.pre("validate", function () {
  if (!this.excerpt?.trim()) this.excerpt = plainText(this.content, 300);
  if (!this.coverImage) this.coverImage = firstImage(this.content);
});
PostSchema.plugin(slugPlugin);

export const Post = defineModel<IPost>("Post", PostSchema);
export default Post;
