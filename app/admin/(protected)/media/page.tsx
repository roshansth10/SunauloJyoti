import { requireAdminSession } from "@/lib/auth/session";
import MediaClient from "./MediaClient";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  await requireAdminSession();
  return <MediaClient />;
}
