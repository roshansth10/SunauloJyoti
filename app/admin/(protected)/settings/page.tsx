import { requireAdminSession } from "@/lib/auth/session";
import SettingsClient from "./SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireAdminSession();
  return <SettingsClient />;
}
