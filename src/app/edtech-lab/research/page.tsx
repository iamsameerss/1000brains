import { redirect } from "next/navigation";

/** The list lives in a section of the category page. */
export default function SectionIndex() {
  redirect("/edtech-lab#research");
}
