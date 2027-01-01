import { requireAdminSession } from "@/lib/auth/session";
import TestimonialsClient from "./TestimonialsClient";

export const dynamic = "force-dynamic";

export default async function TestimonialsPage() {
  await requireAdminSession();
  return <TestimonialsClient />;
}
