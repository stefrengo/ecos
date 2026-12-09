// Testi social di riserva (senza IA): titolo + riassunto + link + hashtag, per canale.
export type SocialDraft = { linkedin: string; facebook: string; instagram: string };

export function templateDrafts(i: { title: string; excerpt: string; url: string }): SocialDraft {
  const ex = i.excerpt.trim();
  return {
    linkedin: `${i.title}\n\n${ex}\n\nLeggi di più: ${i.url}\n\n#ECOS #Europa #Sport #Cultura #InclusioneSociale`.replace(/\n{3,}/g, "\n\n"),
    facebook: `${i.title}\n\n${ex}\n\n👉 ${i.url}`.replace(/\n{3,}/g, "\n\n"),
    instagram: `${i.title}\n\n${ex}\n\nTutti i dettagli: link in bio.\n\n#ECOS #Europa #Sport #Cultura #Inclusione`.replace(/\n{3,}/g, "\n\n"),
  };
}
