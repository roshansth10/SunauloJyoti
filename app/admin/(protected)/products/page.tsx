import { requireAdminSession } from "@/lib/auth/session";
import ProductsClient from "./ProductsClient";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await requireAdminSession();
  return <ProductsClient />;
}
