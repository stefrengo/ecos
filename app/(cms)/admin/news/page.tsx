import ListScreen from "@/components/admin/ListScreen";
import { requireStaff } from "@/lib/adminAuth";

export const metadata = { title: "news" };

export default async function Page() {
  const u = await requireStaff();
  return <ListScreen kind="posts" isAdmin={u.role === "admin"} />;
}
