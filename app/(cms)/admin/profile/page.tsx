import ProfileScreen from "@/components/admin/ProfileScreen";
import { requireStaff } from "@/lib/adminAuth";

export const metadata = { title: "Il mio profilo" };

export default async function Page() {
  const u = await requireStaff();
  return <ProfileScreen id={u.id} email={u.email} name={u.name} />;
}
