import { redirect } from "next/navigation";

/** The blog moved to its own page. */
export default function OldBlogAddress() {
  redirect("/blog");
}
