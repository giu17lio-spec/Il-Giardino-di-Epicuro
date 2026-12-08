export type DialogueCategoryId = "quotidiano" | "cosmo" | "desideri" | "amicizia";

export interface EpicuroPresetItem {
  id: string;
  category: DialogueCategoryId;
  categoryLabel: string;
  question: string;
  answer: string;
  followUpIds: string[];
}

export const DIALOGUE_CATEGORIES: Array<{ id: DialogueCategoryId; label: string }> = [
  { id: "quotidiano", label: "Vita quotidiana" },
  { id: "desideri", label: "Paure e desideri" },
  { id: "cosmo", label: "Sensi e libertà" },
  { id: "amicizia", label: "Amicizia e quiete" },
];

export const EPICURO_PRESETS: EpicuroPresetItem[] = [
  {
    id: "stress-lavoro",
    category: "quotidiano",
    categoryLabel: "Vita quotidiana",
    question: "Lo stress del lavoro non mi lascia dormire la notte.",
    answer: `Vieni, siediti un momento all'ombra di questi ulivi e appoggia a terra il peso che ti sei portato fin qui. Io, Epicuro, so bene quanto l'affanno per ciò che dobbiamo compiere domani sappia rubare il riposo di stanotte: la mente continua a correre come se la vita fosse una gara senza tregua.

Ma ascoltami con semplicità: il corpo non ti chiede ricchezze né applausi, ti chiede solo assenza di dolore e tregua dal rumore. Quando chiudi la porta della tua giornata, ciò che è naturale e necessario è già davanti a te: un tetto sicuro, dell'acqua fresca, il respiro che rallenta. Il resto è spesso un inseguimento di ombre che altri hanno acceso attorno a te.

Stasera prova questo piccolo esercizio del Giardino: prima di coricarti, richiama alla memoria un momento di amicizia sincera o di calma vissuta di recente, e lascia che la gratitudine per ciò che già c'è chiuda dolcemente gli occhi al posto della fretta.`,
    followUpIds: ["desideri-veri", "atarassia", "valore-amicizia"],
  },
  {
    id: "paura-futuro",
    category: "quotidiano",
    categoryLabel: "Vita quotidiana",
    question: "Ho paura che il futuro mi sfugga di mano.",
    answer: `È un timore antico quasi quanto l'uomo, ospite mio: guardare al domani come a un mare imprevedibile e pretendere di governarne ogni onda prima ancora che si sollevi. Ma ricorda ciò che scrissi a Meneceo: il futuro non è né del tutto nostro, né del tutto estraneo a noi.

Se credessimo che tutto dipenda dal destino cieco, saremmo schiavi rassegnati; se pretendessimo di controllare ogni singolo accadimento, vivremmo nell'angoscia perpetua. La saggezza sta nello spazio intermedio: preparare con cura e misura ciò che è in nostro potere oggi, e accogliere con animo fermo ciò che verrà senza consumare il presente nell'attesa.

Il tempo non è un nemico che ci insegue, ma la misura stessa in cui possiamo gustare questo istante. Posa dunque lo sguardo su ciò che hai adesso tra le mani: è lì che si decide la tua pace.`,
    followUpIds: ["caso-clinamen", "paura-morte", "tempo-memoria"],
  },
  {
    id: "solitudine",
    category: "quotidiano",
    categoryLabel: "Vita quotidiana",
    question: "Mi sento solo anche quando sono in mezzo a molta gente.",
    answer: `Non stupirti di questa ferita: le piazze affollate di Atene non sono meno solitarie delle tue città moderne, perché la folla unisce i corpi ma spesso allontana gli animi dietro maschere di prestigio, confronto e rumore.

Proprio per questo volli fondare il Giardino appena fuori dalle mura: non per fuggire gli uomini, ma per ritrovare incontri veri. Non servono cento conoscenti davanti ai quali recitare un ruolo; bastano pochissime persone con cui poter deporre le armi, dividere un pane semplice e dire la verità senza timore di essere giudicati.

La vera solitudine guarisce quando smetti di cercare ammirazione dalla moltitudine e coltivi invece un legame sincero alla volta. Chiediti oggi chi merita una tua parola autentica, non di circostanza: da lì ricomincia la casa comune.`,
    followUpIds: ["valore-amicizia", "vivere-nascosto", "stress-lavoro"],
  },
  {
    id: "tempo-memoria",
    category: "quotidiano",
    categoryLabel: "Vita quotidiana",
    question: "Come posso smettere di rimpiangere il passato o correre sempre avanti?",
    answer: `Guardiamo spesso al tempo come a sabbia che ci viene tolta dalle dita, e così finiamo per non abitare mai l'ora presente. Io invece ho imparato, persino nei giorni di malattia più dura, che la memoria è una sorgente viva capace di nutrire il presente.

Lo stolto dimentica i beni ricevuti non appena passano, lasciandosi divorare dal nuovo desiderio; chi coltiva la quiete custodisce con gratitudine i gesti buoni vissuti, le conversazioni sotto la pergola, le risate condivise, e li lascia riaffiorare come balsamo nei giorni difficili.

Non avere fretta di accumulare anni o traguardi: una vita ben vissuta non si misura dalla lunghezza, ma dalla pienezza con cui sai riconoscere quando qualcosa ti basta. Fermati un istante oggi e ringrazia mentalmente un bene già tuo.`,
    followUpIds: ["atarassia", "sopportare-dolore", "paura-futuro"],
  },
  {
    id: "desideri-veri",
    category: "desideri",
    categoryLabel: "Paure e desideri",
    question: "Come riconosco ciò che desidero davvero da ciò che mi agita?",
    answer: `Nell'orto del Giardino impariamo a distinguere le piante che nutrono dalle erbe che soffocano il terreno. Io divido sempre i desideri in tre misure semplici, che puoi verificare subito sulla tua esperienza quotidiana.

I primi sono i desideri naturali e necessari: bere quando hai sete, mangiare quando hai fame, ripararti dal freddo, riposare, avere un amico fidato. Sono facili da appagare e portano pace immediata. I secondi sono naturali ma non necessari: cibi raffinati o piaceri ricercati; puoi goderne con misura se capitano, senza diventarne dipendente. I terzi — fama, potere, ricchezza senza limite — non sono né naturali né necessari: più li insegui, più accendono invidia e paura.

Ogni volta che un desiderio ti agita il petto, poni questa sola domanda prima di agire: «Se lo otterrò, toglierà un dolore reale o aggiungerà nuovi affanni per mantenerlo?» La risposta ti renderà subito libero.`,
    followUpIds: ["atarassia", "paura-dei", "stress-lavoro"],
  },
  {
    id: "paura-morte",
    category: "desideri",
    categoryLabel: "Paure e desideri",
    question: "Perché non dovrei avere paura della morte?",
    answer: `Molti pensano che non pensarci sia coraggio, ma l'ombra resta dietro le spalle finché non la si guarda con occhi chiari. Abituati a pensare che la morte non è nulla per noi, perché ogni bene e ogni male risiede nella sensazione, e la morte è proprio privazione di ogni sensazione.

Gli atomi che ora compongono il tuo respiro, il tuo sguardo e i tuoi pensieri si scioglieranno con naturalezza quando il cammino sarà compiuto. Non c'è alcuna oscurità in cui tu debba restare cosciente a soffrire: la morte — il più spaventoso dei mali — non è dunque niente per noi, giacché quando ci siamo noi, lei non c'è, e quando c'è lei, noi non ci siamo più.

Comprendere questo non rende triste la vita, al contrario la rende preziosa e leggera: toglie la sete falsa d'immortalità e ci restituisce il gusto intero di questo singolo giorno.`,
    followUpIds: ["paura-dei", "sopportare-dolore", "tempo-memoria"],
  },
  {
    id: "paura-dei",
    category: "desideri",
    categoryLabel: "Paure e desideri",
    question: "Gli dèi o il destino giudicano davvero le nostre colpe?",
    answer: `L'animo umano si avvelena quando immagina sopra di sé occhi severi pronti a punire, premiare o mandare tempeste per vendetta. Ma rifletti su cosa significhi davvero essere perfetti e beati: chi è pienamente felice non conosce ira né bisogno di rivalsa, perché la rabbia e il favore interessato nascono sempre dalla debolezza.

Il divino vive sereno negli intermundia, gli spazi luminosi tra i mondi, imperturbabile nella propria beatitudine, e non si cura di dirigere le nostre piccole paure quotidiane. Non temere dunque castighi celesti né superstizioni: la tua coscienza e l'amicizia con gli uomini saggi sono già una guida sufficiente.

Quando cade la paura di un giudice invisibile, cade insieme la vergogna sterile, e al suo posto resta la responsabilità limpida e gioiosa delle tue azioni.`,
    followUpIds: ["paura-morte", "caso-clinamen", "desideri-veri"],
  },
  {
    id: "sopportare-dolore",
    category: "desideri",
    categoryLabel: "Paure e desideri",
    question: "Come si può restare sereni quando arriva un dolore fisico o una prova dura?",
    answer: `Non sono un filosofo che nega il dolore del corpo con belle parole astratte: so per esperienza diretta cosa significhi soffrire nel corpo fino all'ultimo respiro. Eppure, la quarta medicina del Tetrafarmaco ci insegna a non aggiungere al dolore fisico il terrore della mente.

Osserva la natura stessa della sofferenza: se il male è molto acuto, dura poco — o si scioglie presto oppure spegne il respiro; se invece è cronico e lungo, lascia quasi sempre tregue e consente al piacere dell'animo di prevalere sul disagio. E anche nei giorni più stretti, l'amicizia vicina e il ricordo grato delle gioie condivise sostengono lo spirito.

Non pretendere di non sentire ferite: sii gentile con il tuo corpo quando soffre, chiedi aiuto a chi ti vuole bene e non lasciare che la paura ingigantisca il momento presente.`,
    followUpIds: ["valore-amicizia", "tempo-memoria", "paura-morte"],
  },
  {
    id: "fidarsi-sensi",
    category: "cosmo",
    categoryLabel: "Sensi e libertà",
    question: "I nostri sensi ci ingannano o possiamo fidarci di ciò che vediamo?",
    answer: `Alla Fonte del Giardino mettiamo alla prova questo dubbio con un semplice remo immerso nell'acqua: alla vista appare spezzato, al tatto resta diritto. Qualcuno si affretta a dire che gli occhi mentono; io ti dico invece che ogni sensazione è sempre veritiera.

Da tutti i corpi si staccano di continuo veli sottilissimi di atomi — i simulacri — che viaggiano nell'aria e toccano i nostri occhi. L'acqua piega i raggi e i simulacri portano fedelmente quella deviazione allo sguardo. L'errore non sta mai negli occhi né nelle mani, ma nella nostra opinione affrettata quando concludiamo senza verificare con gli altri sensi e da vicino.

Impara ad applicare questa stessa calma anche nelle relazioni umane: prima di giudicare o allarmarti per un'impressione lontana, avvicinati, verifica e lascia cadere la fretta del giudizio.`,
    followUpIds: ["caso-clinamen", "desideri-veri", "atarassia"],
  },
  {
    id: "caso-clinamen",
    category: "cosmo",
    categoryLabel: "Sensi e libertà",
    question: "Se tutto è fatto di atomi, siamo davvero liberi di scegliere?",
    answer: `Se gli atomi cadessero tutti perfettamente dritti e paralleli nel vuoto infinito come gocce di pioggia inesorabili, non si incontrerebbero mai e noi saremmo soltanto ingranaggi di una necessità cieca. Ma in un punto imprecisato e minimo avviene una lievissima deviazione spontanea: il clinamen.

Quello scarto minuscolo permette agli atomi di sfiorarsi, aggregarsi e far nascere mondi, alberi, voci — e soprattutto spezza il cerchio ferreo del destino. Come nella simulazione dell'Uliveto, basta una piccola deviazione per cambiare l'intero disegno senza spezzare l'armonia della natura.

Così è nella nostra giornata: anche dentro abitudini che sembrano già scritte, resta sempre aperto un piccolo margine di deviazione consapevole in cui puoi dire «oggi scelgo diversamente, con più mitezza».`,
    followUpIds: ["paura-futuro", "fidarsi-sensi", "vivere-nascosto"],
  },
  {
    id: "valore-amicizia",
    category: "amicizia",
    categoryLabel: "Amicizia e quiete",
    question: "Perché l'amicizia è così importante nel Giardino?",
    answer: `Tra tutti i beni che la saggezza procura per rendere felice un'intera esistenza, il più grande di gran lunga è l'acquisto dell'amicizia. Qui sotto la pergola non siamo maestri su un piedistallo e allievi muti: siamo compagni di strada, uomini e donne, liberi e schiavi alla pari.

L'amicizia nasce spesso dall'aiuto reciproco, ma fiorisce poi in qualcosa di gratuito e sicuro: sapere che, qualunque cosa accada, non sei solo ad affrontare il freddo o l'incertezza del mondo. La fiducia in un amico scaccia la paura assai meglio di qualsiasi muro o tesoro accumulato.

Non aspettare di trovare l'amico perfetto per aprire la porta: comincia offrendo ascolto sincero, lealtà nelle piccole cose e gratitudine esplicita a chi già cammina accanto a te.`,
    followUpIds: ["vivere-nascosto", "solitudine", "atarassia"],
  },
  {
    id: "vivere-nascosto",
    category: "amicizia",
    categoryLabel: "Amicizia e quiete",
    question: "Cosa significa esattamente 'vivere nascosto' (làthe biósas)?",
    answer: `«Vivi nascosto» non è un invito alla viltà né al disprezzo degli altri, ma un rimedio limpido contro la febbre di dover apparire a tutti i costi. Quando leghi la tua serenità al consenso pubblico, alle classifiche o alla gloria politica, consegni le chiavi della tua pace nelle mani di chiunque passi.

Vivere nascosto vuol dire sottrarsi alla competizione sterile per scegliere uno spazio umano vivibile: coltivare il proprio mestiere con onestà, proteggere il tempo degli affetti, nutrire l'animo con gli amici invece di bruciarlo per essere applauditi da estranei.

Anche oggi puoi praticare il làthe biósas: scegli un momento della tua giornata in cui nessuno deve sapere cosa fai o approvare il tuo risultato — e assapora quanto diventa silenzioso e leggero il cuore.`,
    followUpIds: ["valore-amicizia", "desideri-veri", "atarassia"],
  },
  {
    id: "atarassia",
    category: "amicizia",
    categoryLabel: "Amicizia e quiete",
    question: "Che cos'è esattamente l'atarassia e come si raggiunge davvero?",
    answer: `Molti confondono la mia filosofia con la ricerca sfrenata di svaghi sempre nuovi. Ma il piacere che io indico come principio e fine della vita felice è assai più sobrio e profondo: assenza di dolore nel corpo — aponia — e assenza di turbamento nell'animo — atarassia.

Non è l'ebbrezza di una festa che lascia stanchezza il mattino seguente; è l'acqua limpida quando il fango si è posato sul fondo della sorgente. Si raggiunge per sottrazione, non per accumulo: togliendo la paura degli dèi, della morte, del giudizio altrui e dei bisogni artificiali.

Quando smetti di pretendere dalla vita ciò che non ti serve per essere in pace, scopri che la felicità non è una vetta lontana da scalare, ma il giardino semplice in cui già ti trovi.`,
    followUpIds: ["desideri-veri", "valore-amicizia", "stress-lavoro"],
  },
];

export function getPresetById(id: string): EpicuroPresetItem | undefined {
  return EPICURO_PRESETS.find((item) => item.id === id);
}
