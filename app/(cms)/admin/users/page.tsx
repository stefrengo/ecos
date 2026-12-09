import UsersScreen from "@/components/admin/UsersScreen";
import { requireAdmin } from "@/lib/adminAuth";

export const metadata = { title: "Utenti" };

export default async function Page() {
  const u = await requireAdmin();
  return <UsersScreen meId={u.id} />;
}
