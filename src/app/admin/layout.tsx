"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SessionProvider, useSession } from "next-auth/react";
import AdminShell from "@/components/admin/AdminShell";
import { Spinner } from "@/components/admin/kit/feedback";

/** Sends visitors who are not signed in to the login page. */
function AdminGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (status === "unauthenticated" && !isLoginPage) router.push("/admin/login");
  }, [status, router, isLoginPage]);

  if (isLoginPage) return <>{children}</>;
  if (status === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Spinner label="Opening the studio…" />
      </div>
    );
  }
  if (!session?.user) return null;

  return <AdminShell>{children}</AdminShell>;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AdminGuard>{children}</AdminGuard>
    </SessionProvider>
  );
}
