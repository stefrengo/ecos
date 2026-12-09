import { supabasePublic } from "@/lib/supabase/public";

// Letture pubbliche dei contenuti inseriti dall'area admin (solo "pubblicato", via RLS).
// Se Supabase non risponde, le pagine restano in piedi con elenchi vuoti.

export type CmsProject = {
  id: string; slug: string; title: string; subtitle: string | null; summary: string | null;
  content: unknown; cover_url: string | null; area: string | null; program: string | null;
  themes: string[]; project_status: "active" | "completed"; year_start: number | null; year_end: number | null;
  ecos_role: string | null; countries: string[]; budget: string | null; website: string | null;
  partners: { name: string; country?: string; logo?: string; url?: string }[];
  documents: { title: string; url: string }[];
  gallery: { url: string; alt?: string }[];
  updated_at: string;
};

export type CmsPost = {
  id: string; slug: string; title: string; excerpt: string | null; content: unknown;
  cover_url: string | null; category: string | null; tags: string[]; project_id: string | null;
  published_at: string | null; created_at: string;
};

export type CmsPage = { id: string; slug: string; title: string; content: unknown; updated_at: string };

export async function getProjects(): Promise<CmsProject[]> {
  try {
    const { data } = await supabasePublic().from("projects").select("*").eq("status", "published")
      .order("year_start", { ascending: false, nullsFirst: false });
    return (data ?? []) as CmsProject[];
  } catch { return []; }
}

export async function getProject(slug: string): Promise<CmsProject | null> {
  try {
    const { data } = await supabasePublic().from("projects").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
    return (data as CmsProject) ?? null;
  } catch { return null; }
}

export async function getPosts(limit = 100): Promise<CmsPost[]> {
  try {
    const { data } = await supabasePublic().from("posts").select("*").eq("status", "published")
      .order("published_at", { ascending: false }).limit(limit);
    return (data ?? []) as CmsPost[];
  } catch { return []; }
}

export async function getPost(slug: string): Promise<CmsPost | null> {
  try {
    const { data } = await supabasePublic().from("posts").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
    return (data as CmsPost) ?? null;
  } catch { return null; }
}

export async function getPostsByProject(projectId: string): Promise<CmsPost[]> {
  try {
    const { data } = await supabasePublic().from("posts").select("*").eq("status", "published").eq("project_id", projectId)
      .order("published_at", { ascending: false }).limit(6);
    return (data ?? []) as CmsPost[];
  } catch { return []; }
}

export async function getPage(slug: string): Promise<CmsPage | null> {
  try {
    const { data } = await supabasePublic().from("pages").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
    return (data as CmsPage) ?? null;
  } catch { return null; }
}
