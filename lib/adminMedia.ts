"use client";
import { supabaseBrowser } from "@/lib/supabase/client";
import { slugify, uid } from "@/lib/blocks";

export type MediaItem = { id: string; url: string; name: string | null; mime: string | null; size: number | null; created_at: string };

const MAX = 15 * 1024 * 1024;

export async function uploadMedia(file: File): Promise<MediaItem> {
  if (file.size > MAX) throw new Error("Il file supera i 15 MB.");
  const sb = supabaseBrowser();
  const { data: auth } = await sb.auth.getUser();
  const now = new Date();
  const dot = file.name.lastIndexOf(".");
  const base = slugify(dot > 0 ? file.name.slice(0, dot) : file.name) || "file";
  const ext = dot > 0 ? file.name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  const path = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${uid()}-${base}${ext ? "." + ext : ""}`;
  const up = await sb.storage.from("media").upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (up.error) throw new Error(up.error.message);
  const url = sb.storage.from("media").getPublicUrl(path).data.publicUrl;
  const ins = await sb.from("media").insert({ path, url, name: file.name, mime: file.type, size: file.size, uploaded_by: auth.user?.id }).select().single();
  if (ins.error) throw new Error(ins.error.message);
  return ins.data as MediaItem;
}
