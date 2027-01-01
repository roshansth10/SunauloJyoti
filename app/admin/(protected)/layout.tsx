import { requireAdminSession } from "@/lib/auth/session";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminSession();

  return (
    <AdminShell username={session.username} initialCsrfToken={session.csrfToken}>
      {children}
    </AdminShell>
  );
}
