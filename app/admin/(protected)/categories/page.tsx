import { requireAdminSession } from "@/lib/auth/session";
import CategoriesClient from "./CategoriesClient";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  await requireAdminSession();
  return <CategoriesClient />;
}
