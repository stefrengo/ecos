import SocialGuidelinesScreen from "@/components/admin/SocialGuidelinesScreen";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseServer } from "@/lib/supabase/server";
import { CHANNELS, EMPTY_GUIDELINE, type Channel, type Guidelines } from "@/lib/socialGuidelines";

export const metadata = { title: "Linee guida social" };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdmin();
  const { data } = await supabaseServer().from("social_settings").select("channel,tone,hashtags,avoid,signature,extra");
  const g = { linkedin: { ...EMPTY_GUIDELINE }, facebook: { ...EMPTY_GUIDELINE }, instagram: { ...EMPTY_GUIDELINE } } as Guidelines;
  for (const r of data ?? []) if (CHANNELS.includes(r.channel as Channel)) g[r.channel as Channel] = { tone: r.tone, hashtags: r.hashtags, avoid: r.avoid, signature: r.signature, extra: r.extra };
  return <SocialGuidelinesScreen initial={g} />;
}
