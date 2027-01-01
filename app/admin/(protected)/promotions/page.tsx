import { requireAdminSession } from "@/lib/auth/session";
import PromotionsClient from "./PromotionsClient";

export const dynamic = "force-dynamic";

export default async function PromotionsPage() {
  await requireAdminSession();
  return <PromotionsClient />;
}
