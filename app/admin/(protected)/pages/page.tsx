import { requireAdminSession } from "@/lib/auth/session";
import PagesClient from "./PagesClient";

export const dynamic = "force-dynamic";

export default async function PagesPage() {
  await requireAdminSession();
  return <PagesClient />;
}
