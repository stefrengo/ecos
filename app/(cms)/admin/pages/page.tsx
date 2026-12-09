import ListScreen from "@/components/admin/ListScreen";
import { requireStaff } from "@/lib/adminAuth";

export const metadata = { title: "pages" };

export default async function Page() {
  const u = await requireStaff();
  return <ListScreen kind="pages" isAdmin={u.role === "admin"} />;
}
