export type PlaceId = "fonte" | "uliveto" | "orto" | "pergola" | "sentiero" | "oggetti";

export interface GardenPlace {
  id: PlaceId;
  orderLabel: string;
  route: string;
  title: string;
  shortTitle: string;
  theme: string;
  description: string;
  thresholdImage?: string;
  glazeClass: string;
  glazeHex: string;
  accentHex: string;
  thresholdPrompt: string;
  thresholdAction: string;
  mapX: number; // percentage on panoramic map (0-100)
  mapY: number; // percentage on panoramic map (0-100)
}

export const GARDEN_MAP_IMAGE = "/src/assets/images/garden_panorama_map_1796644342971.jpg";

export const GARDEN_PLACES: GardenPlace[] = [
  {
    id: "fonte",
    orderLabel: "Luogo I",
    route: "/sensi",
    title: "La Fonte",
    shortTitle: "Fonte",
    theme: "La canonica, i sensi e i simulacri",
    description:
      "Qui l'acqua chiara svela come conosciamo il mondo: i sensi non mentono mai, è il giudizio affrettato a trarci in inganno.",
    thresholdImage: "/src/assets/images/threshold_fonte_1796644343051.jpg",
    glazeClass: "from-[#4B89AC]/55 via-[#4B89AC]/30 to-[#FAF5EB]/90",
    glazeHex: "#4B89AC",
    accentHex: "#4B89AC",
    thresholdPrompt: "Fermati sul bordo di pietra fresca. Prima di pensare, ascolta ciò che vedi e tocchi.",
    thresholdAction: "Tocca l'acqua ed entra",
    mapX: 16,
    mapY: 70,
  },
  {
    id: "uliveto",
    orderLabel: "Luogo II",
    route: "/mondo",
    title: "L'Uliveto",
    shortTitle: "Uliveto",
    theme: "Atomi, vuoto, clinamen e libero arbitrio",
    description:
      "Tra i tronchi antichi scorre la fisica della libertà: una minima deviazione nel vuoto rompe la catena cieca del destino.",
    thresholdImage: "/src/assets/images/threshold_uliveto_1796644343500.jpg",
    glazeClass: "from-[#556B2F]/50 via-[#C59B42]/25 to-[#FAF5EB]/90",
    glazeHex: "#556B2F",
    accentHex: "#556B2F",
    thresholdPrompt: "La luce filtra tra le foglie d'argento. Non tutto cade dritto: c'è spazio per lo scarto.",
    thresholdAction: "Scosta le fronde",
    mapX: 31,
    mapY: 45,
  },
  {
    id: "orto",
    orderLabel: "Luogo III",
    route: "/paure",
    title: "L'Orto",
    shortTitle: "Orto",
    theme: "I desideri e il Tetrafarmaco",
    description:
      "Coltiva ciò che davvero nutre la quiete e lascia fuori ciò che agita l'animo, con le quattro medicine contro la paura.",
    thresholdImage: "/src/assets/images/threshold_orto_1796644343241.jpg",
    glazeClass: "from-[#C66B49]/50 via-[#C66B49]/25 to-[#FAF5EB]/90",
    glazeHex: "#C66B49",
    accentHex: "#C66B49",
    thresholdPrompt: "La terra cotta conserva il calore del giorno. Basta poco per saziare un corpo sereno.",
    thresholdAction: "Apri il cancelletto",
    mapX: 54,
    mapY: 63,
  },
  {
    id: "pergola",
    orderLabel: "Luogo IV",
    route: "/amici",
    title: "La Pergola",
    shortTitle: "Pergola",
    theme: "L'amicizia e il vivere nascosto",
    description:
      "All'ombra dei tralci di vite si spezza il pane con gli amici, lontano dal fragore delle piazze e delle ambizioni.",
    thresholdImage: "/src/assets/images/threshold_pergola_1796644343274.jpg",
    glazeClass: "from-[#C59B42]/55 via-[#D99B4E]/25 to-[#FAF5EB]/90",
    glazeHex: "#C59B42",
    accentHex: "#C59B42",
    thresholdPrompt: "Sotto le foglie di vite il tempo rallenta. Qui la voce si fa confidenza e ascolto.",
    thresholdAction: "Solleva il velo di vite",
    mapX: 79,
    mapY: 54,
  },
  {
    id: "sentiero",
    orderLabel: "Luogo V",
    route: "/gioco",
    title: "Il Sentiero",
    shortTitle: "Sentiero",
    theme: "La prova del cammino quotidiano",
    description:
      "Un breve sentiero al tramonto per allenare lo sguardo: raccogli ciò che è semplice e lascia passare il superfluo.",
    thresholdImage: "/src/assets/images/threshold_sentiero_1796644344150.jpg",
    glazeClass: "from-[#C59B42]/50 via-[#EFE6D5]/45 to-[#FAF5EB]/90",
    glazeHex: "#B58632",
    accentHex: "#B58632",
    thresholdPrompt: "L'erba secca profuma di sole. Ogni passo leggero è una scelta di misura.",
    thresholdAction: "Fai il primo passo",
    mapX: 67,
    mapY: 25,
  },
  {
    id: "oggetti",
    orderLabel: "Atelier Finale",
    route: "/oggetti",
    title: "Gli Oggetti del Giardino",
    shortTitle: "Oggetti",
    theme: "Il Totem 3D e il Libretto su carta nera",
    description:
      "La stanza del fare silenzioso: osserva da vicino il Totem del Tetrafarmaco e sfoglia le tavole rilegate a mano.",
    thresholdImage: "/src/assets/images/atelier_oggetti_banner_1796650065161.jpg",
    glazeClass: "from-[#C59B42]/45 via-[#C66B49]/20 to-[#FAF5EB]/95",
    glazeHex: "#8C6D3F",
    accentHex: "#C59B42",
    thresholdPrompt:
      "Spingi la porta a vetri e ascolta il campanello d'ottone: sul banco della bottega ti aspettano pietra, legno e carta nera.",
    thresholdAction: "Entra in bottega",
    mapX: 88,
    mapY: 22,
  },
];

export function getPlaceByRoute(pathname: string): GardenPlace | undefined {
  return GARDEN_PLACES.find((p) => p.route === pathname);
}
