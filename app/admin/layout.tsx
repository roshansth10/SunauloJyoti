import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | Sunaulo Jyoti",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#FAF7F0] text-[#2B1D0E]">{children}</div>;
}
