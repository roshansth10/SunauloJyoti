import { requireAdminSession } from "@/lib/auth/session";
import EditPageClient from "./EditPageClient";

export const dynamic = "force-dynamic";

export default async function EditPagePage() {
  await requireAdminSession();
  return <EditPageClient />;
}
