import { requireAdminSession } from "@/lib/auth/session";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requireAdminSession();
  return <DashboardClient />;
}
