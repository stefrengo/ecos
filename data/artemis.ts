// Contenuti del sottosito Artemis (copia di ecos-europe.com/artemis).
// Testi ripresi alla lettera dal sito WordPress originale. Le immagini puntano
// ancora ai file del vecchio server: sostituire con file locali (public/artemis)
// quando sarà disponibile il backup della cartella wp-content/uploads.

const OLD = "https://ecos-europe.com/artemis/wp-content/uploads";
// Con NEXT_PUBLIC_MEDIA_BASE (Vercel Blob) le immagini vengono dal nuovo spazio
// (cartella artemis/, originali senza suffisso -NNNxNNN); altrimenti dal vecchio server.
export const img = (path: string) => {
  const base = process.env.NEXT_PUBLIC_MEDIA_BASE;
  if (!base) return `${OLD}/${path}`;
  return `${base.replace(/\/$/, "")}/artemis/${path.replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "")}`;
};

export const artemisNav = [
  { label: "Home", href: "/artemis" },
  { label: "About", href: "/artemis/about-artemis" },
  { label: "Partnership", href: "/artemis/partnership" },
  { label: "Deliverables", href: "/artemis/deliverables" },
  { label: "News", href: "/artemis/news" },
];

export const artemisLogo = img("2026/05/Artemis-v3-DEF-scaled.png");
export const euLogo = img("2026/03/EN_Co-fundedbytheEU_RGB_WHITE-Outline-1024x228.png");
export const euDisclaimer =
  "Views and opinions expressed are however those of the authors only and do not necessarily reflect those of the European Union or the European Education and Culture Executive Agency (EACEA). Neither the European Union nor EACEA can be held responsible for them.";

export const partners: { name: string; logo: string; url: string; text: string[]; main: boolean }[] = [
  {
    main: true,
    name: "European Culture and Sport Organization (ECOS) – Italy (Coordinator)",
    logo: img("2026/03/ECOS_Orizzontale_logo_transparente.png"),
    url: "http://www.ecos-europe.com/",
    text: [
      "ECOS is a not-for-profit organisation, registered in the Italian national register of third sector (RUNTS), comprising professionals aiming to foster and support the development of civil society through projects based on creativity and social inclusion. ECOS aims to stimulate the sharing of knowledge and the international collaboration through initiatives able to enhance development and good practices in the society, and so welfare and social cohesion.",
      "The association operates in different thematic areas, but the experience gained over the past years has allowed it to develop specific projects and particular expertise in managing activities related to mental health. ECOS has coordinated different EU and national projects related to mental health, has signed a pledge with the European Commission, and collaborates with different important mental health institutions like, among others, the European Psychiatric Association, the Mental Health Innovation Network, the European Society for Child and Adolescent Psychiatry.",
      "ECOS has set up an internal Scientific Committee made up of psychiatrists and academic researchers who define the general strategy of the projects, especially those with a great impact on health, and certify the quality and socio-health value of the projects.",
    ],
  },
  {
    main: true,
    name: "Asociación Española de Apoyo en Psicosis (AMAFE) – Spain",
    logo: img("2026/03/amafe.png"),
    url: "https://www.amafe.org/en-gb",
    text: [
      "AMAFE is a non-profit organization with over 30 years of experience supporting people with psychosis and schizophrenia. Recognized as a public utility, AMAFE works to promote the full social integration of individuals with mental illness through a wide range of services backed by public and private support.",
      "Its core activities include psychosocial interventions focused on recovery, as well as support for families, offering personalized and group-based assistance to improve quality of life. AMAFE is also active in awareness-raising campaigns aimed at reducing stigma, and it prioritizes gender equality across its programs. In addition, the organization provides professional training in mental health intervention and actively participates in research projects, helping to ensure that its work is grounded in evidence-based practice. Through these efforts, AMAFE fosters inclusion, empowerment, and well-being for both individuals with mental health challenges and their communities.",
    ],
  },
  {
    main: true,
    name: "KMOP Education & Innovation Hub – Greece",
    logo: img("2026/11/KMOP-EIH-logo.png"),
    url: "http://www.kmop.gr/",
    text: [
      "KMOP is a Greek NGO focused on education, social inclusion, and human rights, with a special emphasis on supporting vulnerable groups like children and youth. It uses research, capacity building, and innovative education to foster systemic change and active civic participation.",
      "KMOP has strong expertise in youth participation, mental health advocacy, and rights-based education. It has led EU-funded projects that promote youth mental well-being, decision-making involvement, and awareness of children’s rights. Through workshops, focus groups, and campaigns, KMOP empowers marginalized youth to shape the systems affecting them.",
      "The organization also works with children in therapeutic and institutional settings, developing tools that amplify their voices and training professionals in rights-based and participatory methods.",
      "Additionally, KMOP developed LiveWithoutBullying, an online platform offering free, anonymous psychological support and educational resources to combat bullying and promote mental well-being.",
    ],
  },
  {
    main: true,
    name: "European Society for Child and Adolescent Psychiatry (ESCAP) – Belgium",
    logo: img("2026/03/escap.jpg"),
    url: "http://www.escap.eu/",
    text: [
      "The European Society for Child and Adolescent Psychiatry (ESCAP) is a not-for-profit association whose purpose is to promote the mental health and wellbeing of children, adolescents and their families. As well as to improve the quality of their lives and to ensure children’s right for support to healthy mental development and for appropriate preventive and therapeutic mental health services and interventions. ESCAP fosters the European knowledge and skills in child and adolescent psychiatry, facilitates and extends the bonds between European countries in mental health issues and spreads the results of research and experiences by publishing reports and organizing scientific conferences and meetings and to collaborate with international organizations with the same or related aims. We have 36 member societies from across Europe. The ESCAP Policy Division promotes health policies, public awareness and public advocacy related to the mental health of children and adolescents and works to increase the standing and authority of the Society in Europe and the European Union. ESCAP is a project partner in the EU Horizon project “Running in the FAMILY – Understanding and predicting the intergenerational transmission of mental illness”.",
    ],
  },
  {
    main: true,
    name: "Open Impact – Italy",
    logo: img("2026/03/assets.webp"),
    url: "https://openimpact.it/it/home",
    text: [
      "Open Impact (OI) is a research-driven SME and spin-off from the University of Milano-Bicocca, specializing in the measurement and management of social impact. Founded in 2019 and officially accredited in 2022, OI blends social research, data science, and digital innovation to help public institutions, civil society, and social enterprises translate social change into measurable outcomes.",
      "With tools like the Open Impact Database® and the Impact Manager® platform, OI supports outcome-based evaluation and participatory research, particularly in complex fields where monetization isn’t feasible—such as services for children and young people. Its evaluations are guided by key frameworks including the UNCRC, the EU Charter of Fundamental Rights, and the Lundy model.",
      "Active in over ten national and EU-funded projects, OI regularly collaborates with schools, local authorities, and welfare agencies to embed evidence-based, impact-driven strategies in youth-centered programs.",
    ],
  },
  {
    main: true,
    name: "Det Flyvende Teater – Denmark",
    logo: img("2026/03/cropped-logo-with-text.png"),
    url: "https://kunstpartiet.com/",
    text: [
      "Det Flyvende Teater (The Flying Theatre) is a project by Kunstpartiet, a Danish entity dedicated to elevate the role of art and culture within society, ensuring these fields are more significantly considered in political decision-making. To achieve this, Kunstpartiet actively participates in the political sphere, contributing to policy discussions. Their work involves proposing specific policies and initiatives designed to support artists and cultural institutions, while also advocating for the integration of artistic perspectives across various aspects of society. This expertise will significantly contribute to the creation of an ARTEMIS Model and, in particular, to the Policy Brief containing recommendations for policymakers and public authorities. Furthermore, the partner will share their solid experience in designing performances for non-traditional venues, effectively blending theatre, music, and opera to engage diverse audiences and utilize art to promote mental health. They have been implementing cross-sectoral collaborations with cultural institutions, performing arts organizations, opera and theatre companies, mental health structures and NGOs interested in exploring new forms of site-specific and immersive performing arts for mental health therapy.",
    ],
  },
  {
    main: true,
    name: "Municipio Roma III – Montesacro – Italy",
    logo: img("2026/03/Screenshot-2026-03-20-alle-18.51.48.png"),
    url: "https://www.comune.roma.it/web/it/municipio-iii.page",
    text: [
      "District III of Rome (Municipio Roma III – Montesacro) is a local public authority serving over 200,000 residents in a diverse area of the city. It delivers a broad range of services, with a strong focus on social welfare, education, urban maintenance, and cultural development. A key priority for the district is supporting young people, particularly those from vulnerable backgrounds and peripheral neighborhoods.",
      "Known for its experience in coordinating complex, multi-stakeholder initiatives, MUN III is currently leading the We-Z project, an innovative effort funded by the European Urban Initiative. This project tackles youth mental health by reimagining neglected public spaces into inclusive, community-driven environments designed to foster well-being and social connection, especially for Generation Z.",
    ],
  },
  {
    main: false,
    name: "NEXT Salute e Servizi S.r.l. (NEXT) – Italy",
    logo: "",
    url: "https://www.facebook.com/p/Next-Salute-Servizi-SRL-100086723780002/",
    // NB: il testo sul sito originale ripete la descrizione del Municipio Roma III
    // (probabile errore di copia): riportato fedelmente, da verificare con ECOS.
    text: [
      "District III of Rome (Municipio Roma III – Montesacro) is a local public authority serving over 200,000 residents in a diverse area of the city. It delivers a broad range of services, with a strong focus on social welfare, education, urban maintenance, and cultural development. A key priority for the district is supporting young people, particularly those from vulnerable backgrounds and peripheral neighborhoods.",
    ],
  },
  {
    main: false,
    name: "City of Zagreb Child and Adolescent Protection Clinic (CPC) – Croatia",
    logo: "",
    url: "https://poliklinika-djeca.hr/",
    text: [
      "CPC is a clinic that specializes in multidisciplinary diagnosing and treating psychosocially distressed children and adolescents, while also providing the necessary support for patients and their families.",
      "It offers educational programs for professionals who work with children such as psychologists, social workers, medical personnel, etc. CPC creates educational materials such as manuals and pamphlets which are intended for general public, primarily for parents to help them in facing complex parental challenges. Many of its experts are teaching at the university level and/ or are renowned court experts",
    ],
  },
  {
    main: false,
    name: "8MOON Film Company – Italy",
    logo: "",
    url: "https://www.8moon.it",
    text: [
      "8MOON is a Rome-based creative production company specializing in cinema and audiovisual storytelling with a strong social and educational focus. The company offers a range of film-related services, including the production of short films, web series, and promotional videos. Their work spans from independent projects to executive productions, encompassing script development, casting, location management, and post-production. They also provide live streaming and media coverage for events, collaborating with experienced directors and screenwriters.",
    ],
  },
];

export const deliverables: { title: string; image: string; pdf?: string }[] = [
  { title: "Toolkit", image: img("2026/03/online-classroom-12-1.png") },
  { title: "Impact Evaluation Report", image: img("2026/03/online-classroom-3.png") },
  {
    title: "Best Practices Review",
    image: img("2026/10/2.png"),
    pdf: img("2026/10/D2.1-ARTEMIS-Best-Practices-Review.pdf"),
  },
  { title: "Training Package", image: img("2026/03/online-classroom-5.png") },
  { title: "Policy Brief", image: img("2026/10/1.png") },
  { title: "ARTEMIS Model", image: img("2026/10/5.png") },
  { title: "Youth Artistic Output", image: img("2026/03/online-classroom-11-1.png") },
  { title: "European Showcase Event", image: img("2026/10/3.png") },
];

export type ArtemisPost = {
  year: string;
  month: string;
  day: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  thumb: string;
  lead?: string;
  hero: string;
  body: string[];
};

export const artemisPosts: ArtemisPost[] = [
  {
    year: "2026",
    month: "05",
    day: "22",
    slug: "artemis-project-announces-the-winner-of-its-logo-contest",
    title: "ARTEMIS Project Announces the Winner of its Logo Contest",
    date: "22 May 2026",
    excerpt:
      "The winner is Ana Isabel Guillén, whose creative proposal received the highest score among the votes expressed by the project partnership.",
    thumb: img("2026/05/artemis_white-400x250.jpg"),
    lead: "The ARTEMIS project is delighted to announce the winner of its official Logo Contest: Ana Isabel Guillén, whose creative proposal received the highest score among the votes expressed by the project partnership.",
    hero: img("2026/05/Artemis-v3-DEF-1024x972.png"),
    body: [
      "Launched to give ARTEMIS a strong and meaningful visual identity, the contest invited graphic designers, artists and creatives to design a logo capable of representing the spirit of the project: Art, Resilience & Therapy for Empowering Mental Wellbeing and Inclusive Self-Expression. ARTEMIS is a Creative Europe project developed by organisations working across youth engagement, mental health and cultural innovation, with the aim of promoting inclusive, non-clinical approaches to support adolescents experiencing emotional distress through artistic and creative expression.",
      "Ana Isabel Guillén’s proposal stood out for its elegant simplicity, symbolic depth and strong connection with the values of ARTEMIS. Her design is built around a single dynamic gesture: one expressive stroke that can be read as the letter A, for ARTEMIS, while also evoking a brushstroke, a dancer, or a musical note in motion. This visual idea beautifully reflects the project’s belief in art as a living, moving and transformative language.",
      "As Ana Isabel explains:",
      "“I looked for a single dynamic gesture, one stroke that reads as an A – for Artemis – but could also be a brushstroke, a dancer, a musical note in motion. The coral stroke represents Artemis’ arrow, pointing up, towards a future built on youth empowerment.”",
      "The logo also carries a meaningful chromatic identity. The coral element conveys warmth, energy and direction, while the turquoise tone was chosen for its connection with mental wellbeing. In the words of the winner, turquoise “feels like mental health” because it is not a regular green, but a more complex and nuanced colour – just like the emotional experiences that ARTEMIS seeks to approach with care, creativity and sensitivity.",
      "Ana Isabel Guillén, who works as an associate professor in mental health and has a deep passion for art, brought together both dimensions in her proposal. Her logo succeeds in translating the essence of ARTEMIS into a visual sign: creative, inclusive, empowering and open to movement.",
      "The ARTEMIS partnership warmly congratulates Ana Isabel Guillén and thanks all participants who contributed to the contest with their ideas, creativity and enthusiasm. The selection process confirmed the importance of involving artists, professionals and citizens in shaping the identity of a project that places participation, self-expression and emotional wellbeing at its core.",
      "The winning logo will now become part of the official visual identity of ARTEMIS and will accompany the project throughout its activities, events and communication materials across Europe.",
      "ARTEMIS thanks Ana Isabel for her inspiring contribution and for capturing, through one simple yet powerful gesture, the project’s commitment to building a future where young people can express themselves, strengthen their resilience and find new forms of connection through art.",
    ],
  },
  {
    year: "2026",
    month: "05",
    day: "19",
    slug: "artemis-at-sip-giovani-2026",
    title: "ARTEMIS at SIP Giovani 2026",
    date: "19 May 2026",
    excerpt: "Exploring the role of culture and art in psychiatric prevention and rehabilitation",
    thumb: img("2026/05/Sip-400x250.png"),
    lead: "Exploring the role of culture and art in psychiatric prevention and rehabilitation",
    hero: img("2026/05/Sip-1024x716.png"),
    body: [
      "From 4 to 6 May 2026, ECOS participated in the National Congress of the Italian Society of Young Psychiatrists – SIP Giovani 2026, held at Hilton Palace in Sorrento, as part of the dissemination activities of the ARTEMIS project.",
      "The congress represented an important opportunity to present ARTEMIS to a specialised audience of psychiatrists, young mental health professionals, researchers and stakeholders active in psychiatric and psychosocial care. During the event, ECOS promoted the project’s objectives, methodology and expected impact, with a particular focus on the role of culture, participatory arts and creative expression as complementary tools for psychiatric prevention, rehabilitation and emotional resilience.",
      "As part of the scientific programme, members of the ECOS Scientific Committee contributed to a symposium dedicated to the relationship between psychiatric care, culture, sport and complementary therapeutic pathways. The session created a space for discussion on how artistic and cultural activities can support wellbeing, motivation, social connection and recovery-oriented practices.",
      "A key element of ECOS’ participation was the administration of a survey to 83 psychiatrists, aimed at better understanding whether and how sport and cultural activities are currently integrated into therapeutic pathways. The survey also investigated the main barriers limiting the systematic use of cultural and sport prescription in psychiatric care.",
      "The results confirmed a strong interest among professionals. More than 85% of respondents reported that they already integrate or prescribe sport and/or cultural activities, either occasionally or in a structured way. However, only 22.9% stated that they do so in a structured manner, showing that these practices are still often used informally rather than being fully embedded in therapeutic protocols.",
      "The survey also highlighted that patients’ regular participation in sport or cultural activities remains limited. Almost half of the respondents reported that fewer than 10% of their patients regularly participate in such activities, while 42.2% indicated that participation involves only a minority of patients. This points to a gap between professional awareness and actual access or engagement.",
      "Among the main barriers identified by psychiatrists were organisational and logistical difficulties, low patient motivation or adherence, and the lack of adequate services and structures. Other challenges included limited economic resources, weak integration with local networks and a lack of specialised professionals.",
      "Another relevant finding concerned training. Only one in five respondents had received structured training on social prescription and the use of sport and culture as therapeutic tools, while 25.3% had never addressed these topics during their professional training. This highlights the need for further awareness raising, knowledge exchange and capacity-building initiatives.",
      "At the same time, the survey revealed a very strong demand for practical support: 90.4% of psychiatrists stated that they would be interested in knowing more about local services to which they could refer patients for sport and cultural activities. This result confirms the importance of developing stronger territorial networks and cooperation between mental health professionals, cultural organisations, sport organisations, social actors and local authorities.",
      "ECOS’ participation in SIP Giovani 2026 strengthened the visibility and scientific relevance of ARTEMIS, positioning the project within a broader discussion on innovative, community-based and cross-sector approaches to mental wellbeing. The findings collected during the congress will support future project activities, particularly in relation to stakeholder engagement, local networking and the promotion of participatory arts as a resource for emotional resilience.",
      "Through this dissemination activity, ARTEMIS promotes the idea that culture and art are not only forms of expression, but can also become meaningful tools for inclusion, prevention, wellbeing and social participation.",
    ],
  },
];
