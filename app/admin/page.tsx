import { redirect } from "next/navigation";
import { isAdminAuthConfigured } from "@/lib/auth/config";
import { getAdminSession } from "@/lib/auth/session";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin/dashboard");
  }

  return <LoginForm authConfigured={isAdminAuthConfigured()} />;
}
