import type { Metadata } from "next";
import AdminPanel from "@/components/admin/AdminPanel";
import Login from "@/components/admin/Login";
import { adminPassword, isAdmin } from "@/lib/auth";
import { getContentFresh } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) {
    return <Login configured={!!adminPassword()} devHint={!process.env.ADMIN_PASSWORD && process.env.NODE_ENV !== "production"} />;
  }
  return <AdminPanel initial={await getContentFresh()} mode="server" />;
}
