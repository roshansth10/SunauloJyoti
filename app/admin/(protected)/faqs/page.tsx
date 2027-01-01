import { requireAdminSession } from "@/lib/auth/session";
import FaqsClient from "./FaqsClient";

export const dynamic = "force-dynamic";

export default async function FaqsPage() {
  await requireAdminSession();
  return <FaqsClient />;
}
