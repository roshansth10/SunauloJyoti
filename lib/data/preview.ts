import "server-only";
import { requireAdminSession } from "@/lib/auth/session";
import {
  loadSettings,
  resolveAboutPage,
  resolveContactPage,
  resolveHelpFaqPage,
  resolveHomePage,
  resolveLegalPage,
  resolveProductsPage,
  resolveTestimonialsPage,
} from "./resolvers";

export async function getPreviewSettings() {
  await requireAdminSession();
  return loadSettings("draft");
}

export async function getPreviewHomePage() {
  await requireAdminSession();
  return resolveHomePage("draft");
}

export async function getPreviewProductsPage() {
  await requireAdminSession();
  return resolveProductsPage("draft");
}

export async function getPreviewAboutPage() {
  await requireAdminSession();
  return resolveAboutPage("draft");
}

export async function getPreviewTestimonialsPage() {
  await requireAdminSession();
  return resolveTestimonialsPage("draft");
}

export async function getPreviewContactPage() {
  await requireAdminSession();
  return resolveContactPage("draft");
}

export async function getPreviewHelpFaqPage() {
  await requireAdminSession();
  return resolveHelpFaqPage("draft");
}

export async function getPreviewLegalPage(route: "privacy-policy" | "terms-and-conditions") {
  await requireAdminSession();
  return resolveLegalPage("draft", route);
}
