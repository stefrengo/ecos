import MediaScreen from "@/components/admin/MediaScreen";
import { requireStaff } from "@/lib/adminAuth";

export const metadata = { title: "Media" };

export default async function Page() {
  const u = await requireStaff();
  return <MediaScreen isAdmin={u.role === "admin"} />;
}
