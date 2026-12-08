export interface BookletPlate {
  id: number;
  title: string;
  subtitle: string;
  imageSrc: string;
  caption: string;
  detailNote: string;
}

export const BOOKLET_PLATES: BookletPlate[] = [
  {
    id: 1,
    title: "Il Giardino",
    subtitle: "Tavola I · Atene, 306 a.C.",
    imageSrc: "/assets/aistudio/IMG_2289_9c534ccc.JPG",
    caption:
      "Un ramoscello d'ulivo inciso in argento e oro apre il racconto della scuola fuori dalle mura: un luogo aperto a tutti, dedicato all'aponia, all'atarassia e all'amicizia.",
    detailNote: "Inchiostro bianco e foglia d'oro su cartoncino nero, rilegatura giapponese in spago naturale.",
  },
  {
    id: 2,
    title: "I Sensi",
    subtitle: "Tavola II · La Canonica",
    imageSrc: "/assets/aistudio/IMG_2290_b7d2687d.JPG",
    caption:
      "I simulacri (eidola) si staccano dalle cose e sfiorano l'occhio come veli sottili: ogni sensazione è veritiera; l'errore nasce soltanto quando la mente giudica di fretta.",
    detailNote: "Garza leggera applicata a rilievo, tratteggio a matita bianca e polvere dorata.",
  },
  {
    id: 3,
    title: "Gli Atomi",
    subtitle: "Tavola III · Atomi e Vuoto",
    imageSrc: "/assets/aistudio/IMG_2291_4d7ff2b3.JPG",
    caption:
      "Nulla nasce dal nulla e nulla si dissolve nel nulla: tutto ciò che esiste è intreccio silenzioso di particelle indivisibili e spazio vuoto infinito.",
    detailNote: "Frammento di pietra, sabbia minerale, orbite a china bianca e foglia secca d'ulivo.",
  },
  {
    id: 4,
    title: "Il Clinamen",
    subtitle: "Tavola IV · La Deviazione Casuale",
    imageSrc: "/assets/aistudio/IMG_2292_45fba865.JPG",
    caption:
      "Una minima, imprevedibile inclinazione rompe la caduta parallela nel vuoto e rende possibile l'incontro della materia — e con esso la libertà umana.",
    detailNote: "Scia di polvere dorata che devia dalle linee verticali tra frammenti di carta e oro.",
  },
  {
    id: 5,
    title: "Il Tetrafarmaco",
    subtitle: "Tavola V · L'Etica e le Quattro Medicine",
    imageSrc: "/assets/aistudio/IMG_2293_c9be7392.JPG",
    caption:
      "Un quadrante legato da due fili di spago divide le quattro cure per liberare l'animo dalla paura: gli dèi, la morte, la facilità del bene, la brevità del dolore.",
    detailNote: "Spago intrecciato a croce, foglia d'ulivo, sale minerale e cotone su rosa dei venti.",
  },
  {
    id: 6,
    title: "I Piaceri",
    subtitle: "Tavola VI · Il Calcolo dei Piaceri",
    imageSrc: "/assets/aistudio/IMG_2294_8eedd0a2.JPG",
    caption:
      "Una piramide materica distingue ciò che toglie il dolore senza creare turbamento da ciò che alimenta ansia e inseguimento senza fine.",
    detailNote: "Foglia d'ulivo, iuta, pane disegnato, tessuto intrecciato e scaglia dorata barrata.",
  },
  {
    id: 7,
    title: "L'Amicizia",
    subtitle: "Tavola VII · L'Amicizia e il Vivere Nascosto",
    imageSrc: "/assets/aistudio/IMG_2295_a9cae41a.JPG",
    caption:
      "Due mani si stringono dentro una corona reale di foglie d'ulivo essiccate: làthe biósas, vivere al riparo dal clamore politico per custodire la pace comune.",
    detailNote: "Corona reale di rametti d'ulivo e fiori secchi cucita sulla tavola nera.",
  },
  {
    id: 8,
    title: "Il Tempo, la Memoria e la Vera Philía",
    subtitle: "Tavola VIII · Tempo e Amicizia",
    imageSrc: "/assets/aistudio/IMG_4601_e3084cb9.jpeg",
    caption:
      "La clessidra e la memoria custodiscono i piaceri vissuti per nutrire la pace del presente; sotto la pergola, gli amici diventano rifugio, vicinanza e sicurezza reciproca.",
    detailNote: "Inchiostro oro su carta nera con clessidra, fasi lunari, foglie d'ulivo e convivio sotto la pergola.",
  },
  {
    id: 9,
    title: "L'Eredità da Epicuro a Lucrezio",
    subtitle: "Tavola IX · Lucrezio e Oltre",
    imageSrc: "/assets/aistudio/IMG_2297_b17a4e0f.JPG",
    caption:
      "Dal rotolo del De Rerum Natura ai papiri di Ercolano fino alla nascita della scienza moderna e al diritto alla felicità: la voce del Giardino attraversa i secoli.",
    detailNote: "Papiro sfrangiato a rilievo, disegno di tempio classico e foglie d'alloro dorate.",
  },
];
