import { requireAdminSession } from "@/lib/auth/session";
import ProductEditor from "@/components/admin/ProductEditor";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdminSession();
  return <ProductEditor mode="create" />;
}
