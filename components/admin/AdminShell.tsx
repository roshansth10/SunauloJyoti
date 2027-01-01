"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ExternalLink,
  FileText,
  FolderTree,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  MessageSquareQuote,
  Package,
  Settings,
  X,
} from "lucide-react";
import { adminFetch, setAdminCsrfToken } from "@/lib/admin/client";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/promotions", label: "Promotions", icon: Megaphone },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminShell({
  username,
  initialCsrfToken,
  children,
}: {
  username: string;
  initialCsrfToken: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // If rendering private preview route, don't cover the preview with the admin sidebar
  const isPreview = pathname?.startsWith("/admin/preview/");

  useEffect(() => {
    setAdminCsrfToken(initialCsrfToken);
  }, [initialCsrfToken]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await adminFetch("/api/admin/auth/logout", { method: "POST" });
    } catch {
      // proceed to login redirect regardless
    } finally {
      setAdminCsrfToken(null);
      router.push("/admin");
      router.refresh();
    }
  }

  if (isPreview) {
    return <>{children}</>;
  }

  const navContent = (
    <div className="flex h-full flex-col bg-[#2B1D0E] text-[#FAF7F0]">
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
          <div className="relative h-9 w-9 shrink-0 rounded-lg bg-[#FAF7F0] p-1">
            <Image
              src="/images/logo.png"
              alt="Sunaulo Jyoti"
              fill
              sizes="36px"
              className="object-contain p-0.5"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-white leading-tight">
              Sunaulo Jyoti
            </p>
            <p className="truncate text-[11px] text-amber-200/80">
              Admin Studio
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation menu"
          className="flex h-11 w-11 items-center justify-center rounded-lg text-amber-100 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Links */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/admin/dashboard"
              ? pathname === "/admin/dashboard"
              : pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#C96F05] text-white shadow-sm"
                  : "text-amber-50/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="border-t border-white/10 p-3 space-y-2">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-amber-100/90 hover:bg-white/10 transition-colors"
        >
          <span>View Live Website</span>
          <ExternalLink className="h-4 w-4 shrink-0" />
        </a>
        <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3.5 py-2">
          <span className="truncate text-xs text-amber-100/80" title={username}>
            {username}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-amber-300 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{signingOut ? "..." : "Log out"}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#2B1D0E] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 shadow-lg">
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin menu"
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {navContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 lg:pl-64">
        {/* Mobile Sticky Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E7DCC8] bg-white/95 px-3 backdrop-blur-sm lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#2B1D0E] hover:bg-[#FAF7F0]"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/admin/dashboard" className="flex items-center gap-2 min-w-0">
            <div className="relative h-7 w-7 shrink-0">
              <Image
                src="/images/logo.png"
                alt="Sunaulo Jyoti"
                fill
                sizes="28px"
                className="object-contain"
              />
            </div>
            <span className="truncate font-display text-sm font-bold text-[#2B1D0E]">
              Sunaulo Jyoti Admin
            </span>
          </Link>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View live website"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-[#C96F05] hover:bg-[#FAF7F0]"
          >
            <ExternalLink className="h-4.5 w-4.5" />
          </a>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 py-5 sm:px-6 sm:py-7 lg:px-8 pb-28 lg:pb-12">
          {children}
        </main>
      </div>
    </div>
  );
}
