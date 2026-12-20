import { notFound } from "next/navigation";

// Any admin address that isn't a screen shows the admin's own 404
// (admin/not-found.tsx), inside the admin, instead of the public site's.
export default function MissingAdminPage() {
  notFound();
}
