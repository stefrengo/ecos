// Regole base per canale (nel codice) + linee guida modificabili dall'admin (tabella social_settings).
export type Channel = "linkedin" | "facebook" | "instagram";
export const CHANNELS: Channel[] = ["linkedin", "facebook", "instagram"];
export const CHANNEL_LABEL: Record<Channel, string> = { linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram" };

export type Guideline = { tone: string; hashtags: string; avoid: string; signature: string; extra: string };
export type Guidelines = Record<Channel, Guideline>;

export const EMPTY_GUIDELINE: Guideline = { tone: "", hashtags: "", avoid: "", signature: "", extra: "" };

// Regole fisse per canale: lunghezza, struttura, uso del link.
export const BASE_RULES: Record<Channel, string> = {
  linkedin:
    "600-1000 caratteri, 2-3 brevi paragrafi separati da una riga vuota. Tono professionale e istituzionale. Apri con il fatto o il tema, non con un saluto. Se pertinente cita il cofinanziamento europeo. Il link va in una riga a sé, prima degli hashtag. Massimo 3-5 hashtag in fondo.",
  facebook:
    "250-500 caratteri, tono accessibile e divulgativo, frasi brevi. Al massimo 1 emoji sobria. Il link va in una riga a sé. Niente più di 2 hashtag.",
  instagram:
    "300-700 caratteri, prima riga incisiva (si vede solo quella nell'anteprima), paragrafi molto brevi. Il link non è cliccabile: scrivi «link in bio». In fondo 5-8 hashtag pertinenti, su una riga separata.",
};

export const GENERAL_RULES = `Sei l'addetto ai social di ECOS (European Culture and Sport Organization), organizzazione che lavora su cooperazione internazionale, formazione e mobilità europea, inclusione sociale attraverso sport e cultura.
Scrivi in italiano, con tono caldo, concreto e istituzionale ma umano. Niente enfasi esagerata, niente frasi fatte da marketing, niente "scopri", "non perdere", "imperdibile". Usa solo informazioni presenti nel testo fornito: non inventare dati, date, luoghi o persone. Non attribuire frasi a persone se non sono nel testo.`;

export function channelBlock(c: Channel, g: Guideline): string {
  const lines = [`Regole ${CHANNEL_LABEL[c]}: ${BASE_RULES[c]}`];
  if (g.tone.trim()) lines.push(`Tono specifico: ${g.tone.trim()}`);
  if (g.hashtags.trim()) lines.push(`Hashtag fissi da includere (oltre a quelli pertinenti): ${g.hashtags.trim()}`);
  if (g.avoid.trim()) lines.push(`Parole o espressioni da evitare: ${g.avoid.trim()}`);
  if (g.signature.trim()) lines.push(`Chiudi sempre con questa riga (dopo il link, prima degli hashtag se presenti): ${g.signature.trim()}`);
  if (g.extra.trim()) lines.push(`Altre indicazioni: ${g.extra.trim()}`);
  return lines.join("\n");
}

export function buildInstructions(g: Guidelines, only?: Channel): string {
  const chans = only ? [only] : CHANNELS;
  const fmt = `{${chans.map((c) => `"${c}": "..."`).join(", ")}}`;
  return `${GENERAL_RULES}
Produci ${only ? "il testo per un solo canale" : "tre testi, uno per canale"}, adattando davvero forma e contenuto a ciascun canale (non copiare lo stesso testo).
${chans.map((c) => channelBlock(c, g[c])).join("\n\n")}
Rispondi SOLO con un oggetto JSON valido nel formato ${fmt}, senza testo prima o dopo.`;
}
