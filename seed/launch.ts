/**
 * The real pages of the site (texts from the prototype and setup-progetto),
 * for the launch. Only creates what is missing: a document that already
 * exists is never touched, so running it again is safe.
 *
 *   npx sanity exec seed/launch.ts --with-user-token -- --dataset production
 *   npx sanity exec seed/launch.ts -- --out launch.ndjson    (writes no dataset)
 *
 * Nothing the association has not confirmed goes online: those sections are
 * `hidden`, those activities are drafts.
 */
import {createHash} from 'node:crypto'
import {createReadStream, readFileSync, writeFileSync} from 'node:fs'
import {basename} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {API_VERSION, DATASETS, singletonId} from '../constants'
import {
  PAGES,
  type SeedDocument,
  arg,
  bullets,
  external,
  fact,
  figure,
  heading,
  keyed,
  language,
  linked,
  page,
  paragraphs,
  ref,
  toPage,
} from './helpers'

const out = arg('out')
const dataset = arg('dataset')
if (!out && !Object.values<string | undefined>(DATASETS).includes(dataset)) {
  throw new Error(
    'Pass --dataset production (or development), or --out <file> to write no dataset.',
  )
}

const client = getCliClient({apiVersion: API_VERSION}).withConfig({
  dataset: dataset ?? DATASETS.DEVELOPMENT,
})

const TO_COMPLETE = 'DA COMPLETARE'

const seo = (description: string, title?: string) => ({
  seo: {_type: 'seo', description, ...(title && {title})},
})

// --- photos ----------------------------------------------------------------

const SAMPLE_PHOTOS = '../asac-website/public/images/sample'
const SAMPLE_PHOTO_SIZE = '1400x763'
const SAMPLE_CAPTION = 'Immagine illustrativa generata con AI.'

// With `--out` the asset ID is computed the way Sanity does, without uploading.
const getPhoto = async (name: string) => {
  const path = `${SAMPLE_PHOTOS}/${name}-inc.jpg`
  if (out) {
    const hash = createHash('sha1').update(readFileSync(path)).digest('hex')
    return `image-${hash}-${SAMPLE_PHOTO_SIZE}-jpg`
  }
  const asset = await client.assets.upload('image', createReadStream(path), {
    filename: basename(path),
  })
  return asset._id
}

const officePhoto = figure(
  await getPhoto('sede'),
  "Persone riunite attorno a un tavolo, in una sala con vista sull'Arena di Verona",
  SAMPLE_CAPTION,
)

// --- activities ------------------------------------------------------------

const activity = (
  id: string,
  order: number,
  title: string,
  text: string,
  {slug, ...fields}: {slug: string; [field: string]: unknown},
): SeedDocument => ({
  _id: id,
  _type: 'activity',
  title,
  slug: {_type: 'slug', current: slug},
  description: paragraphs(text),
  order,
  ...fields,
})

const activities = [
  activity(
    'activity-walks',
    1,
    'Camminate',
    'In gruppo, al passo di tutti. Si parte insieme e si arriva insieme: il miglior allenamento per il cuore è quello che si fa volentieri.',
    {slug: 'camminate', category: 'walk', audience: 'Tutti'},
  ),
  activity(
    'drafts.activity-square',
    2,
    'In piazza',
    'Giornate di prevenzione nelle piazze di Verona: misuriamo la pressione, rispondiamo alle domande e spieghiamo come proteggere il cuore.',
    {
      slug: 'in-piazza',
      category: 'square',
      image: figure(
        await getPhoto('piazza'),
        'Persone a un gazebo di prevenzione in una piazza',
        SAMPLE_CAPTION,
      ),
    },
  ),
  activity(
    'drafts.activity-screening',
    3,
    'Screening',
    'Controlli gratuiti con medici volontari, anche per i più piccoli, per scoprire presto ciò che si può curare.',
    {
      slug: 'screening',
      audience: 'Adulti e bambini',
      howToTakePart: 'Su prenotazione',
      image: figure(
        await getPhoto('screening'),
        "Una cardiologa esegue un'ecografia a una bambina, accanto alla madre",
        SAMPLE_CAPTION,
      ),
    },
  ),
  activity(
    'drafts.activity-meetings',
    4,
    'Incontri',
    'Serate e convegni con cardiologi e specialisti, per conoscere i fattori di rischio e riconoscere i segnali del cuore.',
    {
      slug: 'incontri',
      category: 'meeting',
      image: figure(
        await getPhoto('incontro'),
        'Un convegno in un auditorium pieno, un relatore parla dal palco',
        SAMPLE_CAPTION,
      ),
    },
  ),
]

// --- pages -----------------------------------------------------------------

const join = toPage(PAGES.membership, 'Diventa socio')
const writeToUs = toPage(PAGES.contacts, 'Scrivici', 'link', 'scrivici')

const steps = (rows: string[][]) =>
  keyed(rows.map(([title, text, note]) => ({_type: 'step', title, text, ...(note && {note})})))

const membershipSteps = steps([
  ['Compila la richiesta', 'Lasciaci nome e telefono: ti richiamiamo noi.', 'Due minuti'],
  [
    'Ti richiamiamo',
    "Un volontario ti contatta, ti racconta l'associazione e risponde alle tue domande.",
    'Entro pochi giorni',
  ],
  [
    'Versi la quota',
    "L'importo annuale lo decide l'assemblea dei soci. Ti diamo noi le indicazioni per il versamento.",
    "Una volta all'anno",
  ],
  ['Partecipa', 'Alle camminate, agli eventi e alle assemblee.', 'Da subito'],
])

const home = {
  ...page(PAGES.home, 'Home', 'home', [
    {
      _type: 'hero',
      title: 'Il bene\ncircola.',
      subtitle:
        "Amici del Cuore Scaligera è l'associazione che a Verona tiene in movimento i cuori: camminate, eventi sportivi, prevenzione cardiovascolare.",
      actions: keyed([join, toPage(PAGES.support, 'Sostienici', 'link')]),
    },
    {
      _type: 'imageWithText',
      background: 'vein',
      curvedEdge: true,
      anchor: 'chi-siamo',
      title: 'Chi siamo',
      statement:
        "Siamo volontari che a Verona tengono vivo il cuore della comunità. Come il sangue, l'aiuto parte da chi può, arriva a chi serve e torna a tutti.",
      text: paragraphs(
        'Promuoviamo la prevenzione delle malattie cardiovascolari con camminate, eventi sportivi e momenti di informazione aperti a tutti.',
      ),
      actions: keyed([toPage(PAGES.association, "L'associazione", 'link')]),
    },
    {
      _type: 'upcomingEvents',
      anchor: 'eventi',
      title: 'Prossimi eventi',
      count: 6,
      allEventsLink: toPage(PAGES.events, 'Tutto il calendario', 'link'),
    },
    {
      _type: 'activityGrid',
      background: 'artery',
      anchor: 'attivita',
      title: 'Le nostre attività',
      variant: 'tabs',
      actions: keyed([
        toPage(PAGES.events, 'Vedi gli eventi'),
        toPage(PAGES.activities, 'Tutte le attività'),
      ]),
    },
    {
      _type: 'journey',
      anchor: 'diventa-socio',
      title: 'Diventa socio',
      intro:
        "La quota sostiene le attività dell'anno e ti dà voce nelle scelte dell'associazione. Quattro passaggi, dal primo contatto alla prima camminata insieme.",
      action: toPage(PAGES.home, 'Inizia la richiesta', 'button', 'richiesta'),
      membershipFormInFirstStep: true,
      steps: membershipSteps,
    },
    {
      _type: 'fivePerThousand',
      background: 'stone',
      anchor: 'sostienici',
      title: 'Fai circolare il bene',
      variant: 'banner',
      image: officePhoto,
      actions: keyed([toPage(PAGES.support, 'Tutti i modi per sostenerci', 'link')]),
    },
    {
      _type: 'latestNews',
      anchor: 'news',
      title: 'Ultime notizie',
      count: 3,
      allNewsLink: toPage(PAGES.news, 'Tutte le notizie', 'link'),
    },
    {
      _type: 'quickContacts',
      background: 'vein',
      curvedEdge: true,
      anchor: 'contatti',
      title: 'Contatti',
      writeToUsLink: writeToUs,
    },
  ]),
  ...seo(
    "L'associazione di volontari che a Verona tiene in movimento i cuori: camminate, eventi sportivi e prevenzione cardiovascolare.",
    'Amici del Cuore Scaligera',
  ),
}

const association = {
  ...page(PAGES.association, 'Associazione', 'associazione', [
    {
      _type: 'pageHeader',
      title: "L'associazione",
      subtitle:
        "Volontari e soci che a Verona lavorano per un'idea semplice: un cuore si protegge meglio quando non è solo.",
      image: officePhoto,
      variant: 'default',
    },
    {
      _type: 'imageWithText',
      background: 'vein',
      title: 'Cosa ci muove',
      statement:
        'Le malattie del cuore si possono prevenire, riconoscere presto e affrontare meglio. Noi portiamo questa possibilità a Verona.',
      text: paragraphs(
        'Organizziamo camminate ed eventi sportivi aperti a tutti, e parliamo di prevenzione: per chi ha già avuto un problema di cuore, per i suoi familiari e per chi vuole evitarlo.',
        'Ci sostengono le quote dei soci, le donazioni e il 5×1000.',
      ),
    },
    {
      _type: 'journey',
      hidden: true,
      title: 'La nostra storia',
      intro: TO_COMPLETE,
      steps: steps([
        ['Le origini', TO_COMPLETE, 'Anno'],
        ['Le prime camminate', TO_COMPLETE, 'Anno'],
        ['Oggi', TO_COMPLETE, 'Anno'],
      ]),
    },
    {
      _type: 'people',
      hidden: true,
      background: 'stone',
      title: 'Il consiglio direttivo',
      intro: "Eletto dall'assemblea dei soci.",
      group: 'board',
    },
    {
      _type: 'imageWithText',
      background: 'stone',
      title: 'Trasparenza',
      text: paragraphs("I dati dell'associazione, lo statuto e i bilanci sono pubblici."),
      actions: keyed([toPage(PAGES.transparency, 'Dati e documenti', 'link')]),
    },
    {
      _type: 'callToAction',
      background: 'artery',
      curvedEdge: true,
      title: 'Un cuore solo non basta.',
      text: "Associarti sostiene le attività dell'anno e ti dà voce nelle scelte dell'associazione.",
      actions: keyed([join]),
    },
  ]),
  ...seo(
    'Chi siamo: volontari e soci che a Verona promuovono la prevenzione delle malattie cardiovascolari con camminate ed eventi aperti a tutti.',
  ),
}

const transparency = {
  ...page(PAGES.transparency, 'Trasparenza', 'associazione/trasparenza', [
    {
      _type: 'pageHeader',
      title: 'Trasparenza',
      subtitle: "I dati dell'associazione e i documenti che la legge chiede di rendere pubblici.",
      backLink: toPage(PAGES.association, "L'associazione", 'link'),
      variant: 'compact',
    },
    {
      _type: 'factList',
      background: 'stone',
      title: 'Chi siamo, per la legge',
      useLegalData: true,
    },
    {_type: 'documentList', title: 'Documenti', mode: 'automatic'},
  ]),
  ...seo(
    "Dati identificativi, statuto, bilanci e rendiconti dell'Associazione Amici del Cuore Scaligera di Verona.",
  ),
}

const activitiesPage = {
  ...page(PAGES.activities, 'Attività', 'attivita', [
    {
      _type: 'pageHeader',
      title: 'Cosa facciamo',
      subtitle:
        "Le attività che ripetiamo tutto l'anno. Le date di ognuna sono nel calendario degli eventi.",
      variant: 'default',
    },
    {_type: 'activityGrid', background: 'stone', variant: 'chapters'},
    {
      _type: 'callToAction',
      background: 'vein',
      curvedEdge: true,
      title: 'Vuoi darci una mano?',
      text: 'Ogni attività ha bisogno di volontari: per accogliere, organizzare, accompagnare.',
      actions: keyed([toPage(PAGES.contacts, 'Scrivici', 'button', 'scrivici')]),
    },
  ]),
  ...seo(
    "Le attività degli Amici del Cuore Scaligera a Verona durante l'anno: a chi si rivolgono e come partecipare.",
  ),
}

const eventsPage = {
  ...page(PAGES.events, 'Eventi', 'eventi', [
    {
      _type: 'pageHeader',
      title: 'Eventi',
      subtitle: "I prossimi appuntamenti, aperti a tutti, e l'archivio di quelli passati.",
      variant: 'compact',
    },
    {_type: 'eventCalendar', showFilters: true, showArchive: true},
    {
      _type: 'callToAction',
      background: 'vein',
      curvedEdge: true,
      title: 'Organizzi qualcosa con noi?',
      text: 'Scuole, aziende, società sportive: raccontaci la tua idea.',
      actions: keyed([toPage(PAGES.contacts, 'Proponi un evento', 'button', 'scrivici')]),
    },
  ]),
  ...seo(
    'Il calendario degli eventi degli Amici del Cuore Scaligera a Verona: camminate, eventi sportivi e appuntamenti sulla prevenzione.',
  ),
}

const newsPage = {
  ...page(PAGES.news, 'News', 'news', [
    {
      _type: 'pageHeader',
      title: 'News',
      subtitle: 'Cosa abbiamo fatto e cosa stiamo preparando.',
      variant: 'compact',
    },
    {_type: 'newsList', showNewsletter: true, showFilters: true, pageSize: 12},
  ]),
  ...seo(
    "Le notizie degli Amici del Cuore Scaligera: resoconti degli eventi, prevenzione e vita dell'associazione.",
  ),
}

const support = {
  ...page(PAGES.support, 'Sostienici', 'sostienici', [
    {
      _type: 'pageHeader',
      title: 'Fai circolare il bene',
      subtitle: 'I modi per sostenerci, dal più semplice.',
      variant: 'default',
    },
    {
      _type: 'fivePerThousand',
      background: 'artery',
      curvedEdge: true,
      anchor: 'cinquepermille',
      title: 'Il 5×1000',
      note: 'Vale anche per il 730 precompilato e per la Certificazione Unica.',
      variant: 'section',
    },
    {
      _type: 'bankTransfer',
      hidden: true,
      background: 'vein',
      anchor: 'bonifico',
      title: 'Con un bonifico',
      text: 'Una tantum o ricorrente, dalla tua banca. Per la ricevuta della donazione indica nome e codice fiscale nella causale.',
      account: 1,
    },
    {
      _type: 'imageWithText',
      hidden: true,
      anchor: 'online',
      title: 'Online',
      text: paragraphs('Con carta o conto PayPal, in pochi secondi.'),
      actions: keyed([external('https://www.paypal.com/donate', 'Dona con PayPal')]),
    },
    {
      _type: 'donationUses',
      hidden: true,
      background: 'stone',
      title: 'Cosa finanzia la tua donazione',
      intro: 'Esempi concreti di come usiamo i fondi.',
      items: keyed([{_type: 'donationUse', item: TO_COMPLETE, amount: 0}]),
    },
    {
      _type: 'callToAction',
      title: 'Donazioni di aziende, in memoria, lasciti',
      text: 'Parliamone insieme: ti spieghiamo come fare.',
      actions: keyed([toPage(PAGES.contacts, 'Scrivici', 'button', 'scrivici')]),
    },
  ]),
  ...seo(
    'Come sostenere gli Amici del Cuore Scaligera di Verona: 5×1000, donazioni e quota associativa.',
  ),
}

const membership = {
  ...page(PAGES.membership, 'Diventa socio', 'diventa-socio', [
    {
      _type: 'pageHeader',
      title: 'Diventa socio',
      subtitle:
        "Un cuore solo non basta. Con la tua quota la prevenzione arriva a più persone, e tu hai voce nelle scelte dell'associazione.",
      actions: keyed([toPage(PAGES.membership, 'Fai richiesta', 'button', 'richiesta')]),
      variant: 'default',
    },
    {
      _type: 'highlights',
      background: 'vein',
      curvedEdge: true,
      title: 'Perché associarsi',
      items: keyed(
        [
          [
            'Sostieni la prevenzione',
            'La quota finanzia le camminate, gli eventi e il materiale informativo.',
          ],
          ['Hai voce', "Partecipi all'assemblea dei soci, voti e proponi nuove attività."],
          [
            'Non sei solo',
            'Trovi persone che hanno vissuto la tua stessa esperienza e volontari pronti ad ascoltare.',
          ],
        ].map(([title, text]) => ({_type: 'highlight', title, text})),
      ),
    },
    {
      _type: 'splitList',
      hidden: true,
      background: 'artery',
      title: 'La quota',
      intro: "Si versa una volta all'anno. L'importo lo decide l'assemblea dei soci.",
      rows: keyed([{_type: 'splitRow', item: 'Socio ordinario', value: TO_COMPLETE}]),
    },
    {
      _type: 'journey',
      title: 'Come si fa',
      intro: 'Quattro passaggi, dal primo contatto alla prima camminata insieme.',
      membershipFormInFirstStep: true,
      steps: membershipSteps,
    },
    {
      _type: 'documentList',
      background: 'stone',
      anchor: 'moduli',
      title: 'Preferisci la carta?',
      intro: 'Scarica il modulo, compilalo e portalo in sede.',
      mode: 'automatic',
      categories: ['forms'],
    },
    {
      _type: 'faq',
      title: 'Domande frequenti',
      items: keyed([
        {
          _type: 'faqItem',
          question: 'Chi può diventare socio?',
          answer: paragraphs(
            "Chiunque condivida gli scopi dell'associazione: non serve aver avuto un problema di cuore.",
          ),
        },
        {
          _type: 'faqItem',
          question: 'Quanto costa?',
          answer: paragraphs(
            "La quota annuale la decide l'assemblea dei soci. Dopo la richiesta ti diamo l'importo e tutte le indicazioni per versarla.",
          ),
        },
        {
          _type: 'faqItem',
          question: 'Devo partecipare a tutte le attività?',
          answer: paragraphs(
            "No. Partecipi a ciò che ti interessa, quando puoi. Anche solo sostenere l'associazione con la quota fa la differenza.",
          ),
        },
        {
          _type: 'faqItem',
          question: 'Come vengono usati i miei dati?',
          answer: [
            linked(
              "Solo per ricontattarti e gestire la tua richiesta. I dettagli sono nell'[informativa privacy].",
              toPage(PAGES.privacy, '').link,
            ),
          ],
        },
      ]),
    },
  ]),
  ...seo(
    'Diventa socio degli Amici del Cuore Scaligera di Verona: perché associarsi, come si fa e il modulo di richiesta online.',
  ),
}

const contacts = {
  ...page(PAGES.contacts, 'Contatti', 'contatti', [
    {
      _type: 'quickContacts',
      background: 'vein',
      title: 'Contatti',
      isPageHeading: true,
      showEmail: true,
    },
    {
      _type: 'requestForm',
      anchor: 'scrivici',
      formType: 'contact',
      title: 'Scrivici',
      text: 'Per informazioni, per proporre un evento o per diventare volontario. Rispondiamo entro qualche giorno.',
      note: "Per un'emergenza chiama il 112: questo modulo non è un servizio sanitario.",
      successMessage:
        'Grazie, abbiamo ricevuto il tuo messaggio. Ti rispondiamo entro qualche giorno.',
    },
    {
      _type: 'staticMap',
      hidden: true,
      background: 'stone',
      anchor: 'arrivare',
      title: 'Come arrivare',
      directions: keyed([
        fact('A piedi', TO_COMPLETE),
        fact('In autobus', TO_COMPLETE),
        fact('In auto', TO_COMPLETE),
      ]),
    },
  ]),
  ...seo(
    'Come contattare gli Amici del Cuore Scaligera di Verona: recapiti, sede e modulo per scriverci.',
  ),
}

const toTransparency = toPage(PAGES.transparency, '').link
const toContacts = toPage(PAGES.contacts, '').link

const privacy = {
  ...page(PAGES.privacy, 'Privacy e cookie', 'privacy', [
    {
      _type: 'pageHeader',
      title: 'Privacy e cookie',
      subtitle:
        'Come trattiamo i tuoi dati, in parole semplici. Ultimo aggiornamento: 17 dicembre 2026.',
      variant: 'compact',
    },
    {
      _type: 'longText',
      showToc: true,
      body: [
        heading('h2', 'Chi tratta i dati'),
        linked(
          "Il titolare del trattamento è l'Associazione Amici del Cuore Scaligera. Sede, codice fiscale, email e PEC sono nella pagina [Trasparenza]. Per qualsiasi domanda sui tuoi dati scrivici dalla pagina [Contatti].",
          toTransparency,
          toContacts,
        ),
        heading('h2', 'Quali dati'),
        ...paragraphs('Raccogliamo i dati che ci dai tu con i moduli del sito:'),
        ...bullets(
          'nome e cognome, telefono ed email;',
          'il comune e il tipo di quota, se chiedi di diventare socio e li indichi;',
          'il motivo del contatto e il testo del messaggio.',
        ),
        ...paragraphs(
          "Insieme alla richiesta salviamo la data, la pagina da cui l'hai inviata e la versione di questa informativa.",
          'Non ti chiediamo dati sulla salute: per favore, non scriverli nei messaggi.',
          "Quando visiti il sito, i server che lo ospitano registrano dati tecnici come l'indirizzo IP, il browser e la pagina richiesta. Servono a far funzionare il sito e a proteggerlo.",
        ),
        heading('h2', 'Perché li usiamo'),
        ...bullets(
          'Per rispondere ai messaggi e ricontattarti: con il tuo consenso, che puoi ritirare quando vuoi (art. 6, par. 1, lett. a del GDPR).',
          "Per gestire la richiesta di diventare socio: sono i passi che ci chiedi prima dell'iscrizione (art. 6, par. 1, lett. b).",
          'Per la sicurezza del sito: è un nostro interesse legittimo (art. 6, par. 1, lett. f).',
        ),
        ...paragraphs(
          'I campi senza la scritta “facoltativo” sono necessari: senza, non possiamo risponderti. Non usiamo i dati per pubblicità, non creiamo profili e non prendiamo decisioni automatiche.',
        ),
        heading('h2', 'Chi li vede'),
        ...paragraphs(
          "Le persone incaricate dall'associazione che gestiscono il sito e le richieste. Non vendiamo i dati e non li diffondiamo.",
          'Ci aiutano due fornitori, che li trattano per nostro conto:',
        ),
        ...bullets(
          'Sanity, il sistema in cui sono salvati i contenuti del sito e le richieste;',
          'Netlify, che ospita il sito.',
        ),
        heading('h2', 'Dove sono conservati'),
        ...paragraphs(
          "Le richieste sono salvate su server nell'Unione europea. Alcuni fornitori, come Netlify, hanno sede negli Stati Uniti: i dati possono passare anche da server fuori dall'Unione europea, con le garanzie previste dal GDPR (artt. 44 e seguenti).",
        ),
        heading('h2', 'Per quanto tempo'),
        ...paragraphs(
          "Le richieste inviate dal sito si cancellano in automatico dopo 24 mesi: il controllo avviene una volta al mese. I dati di chi diventa socio sono conservati per la durata dell'iscrizione e per il tempo richiesto dalla legge.",
        ),
        heading('h2', 'I tuoi diritti'),
        linked(
          'Puoi chiederci in qualsiasi momento di vedere, correggere, cancellare o ricevere i tuoi dati, di limitarne l’uso, di opporti o di ritirare il consenso. Scrivici dalla pagina [Contatti]: ti rispondiamo entro un mese.',
          toContacts,
        ),
        linked(
          'Se pensi che i tuoi dati non siano trattati correttamente, puoi presentare reclamo al [Garante per la protezione dei dati personali].',
          external('https://www.garanteprivacy.it', '').link,
        ),
        heading('h2', 'Cookie'),
        ...paragraphs(
          'Questo sito non usa cookie: né di profilazione, né statistici. Per questo non trovi nessun banner da accettare.',
          'Le immagini arrivano dai server di Sanity, che per inviartele riceve il tuo indirizzo IP. I link verso altri siti, come le mappe, seguono le regole di quei siti.',
        ),
      ],
    },
  ]),
  ...seo(
    'Quali dati raccoglie il sito degli Amici del Cuore Scaligera, perché, per quanto tempo e quali sono i tuoi diritti. Nessun cookie.',
  ),
}

const pages = [
  home,
  association,
  transparency,
  activitiesPage,
  eventsPage,
  newsPage,
  support,
  membership,
  contacts,
  privacy,
]

// --- site-wide -------------------------------------------------------------

// Tax code, addresses, contacts, IBAN and figures are the association's to give.
const settings: SeedDocument = {
  _id: singletonId('settings'),
  _type: 'settings',
  legalName: 'Associazione Amici del Cuore Scaligera',
  fivePerThousandText:
    'Non ti costa nulla: nella dichiarazione dei redditi firma nel riquadro degli enti del Terzo settore e scrivi il nostro codice fiscale.',
  homePage: ref(PAGES.home),
  seoTitleTemplate: '%s · Amici del Cuore Scaligera',
  seoDescription:
    'Associazione di volontari per la prevenzione cardiovascolare a Verona: camminate, eventi sportivi e informazione.',
}

const menuItem = (id: string, label: string) => ({
  _type: 'menuItem',
  label,
  link: toPage(id, '').link,
})

const navigation: SeedDocument = {
  _id: singletonId('navigation'),
  _type: 'navigation',
  ...language,
  menu: keyed([
    menuItem(PAGES.association, 'Associazione'),
    menuItem(PAGES.activities, 'Attività'),
    menuItem(PAGES.events, 'Eventi'),
    menuItem(PAGES.news, 'News'),
    menuItem(PAGES.support, 'Sostienici'),
  ]),
  primaryAction: join,
  footerText: 'Associazione di volontari per la prevenzione cardiovascolare a Verona.',
  footerLinks: keyed([
    menuItem(PAGES.contacts, 'Contatti'),
    menuItem(PAGES.transparency, 'Trasparenza'),
    menuItem(PAGES.privacy, 'Privacy e cookie'),
  ]),
  footerAction: join,
  credits:
    'Modello 3D: “Human heart, realistic anatomical model” di Abdur Razzak Sawon, licenza CC BY 4.0, modificato (shader e materiali).',
}

// --- write -----------------------------------------------------------------

const documents: SeedDocument[] = [...activities, ...pages, settings, navigation]

if (out) {
  writeFileSync(out, documents.map((document) => JSON.stringify(document)).join('\n'))
  console.log(`Wrote ${documents.length} documents to ${out}. No dataset was touched.`)
} else {
  const ids = documents.map(({_id}) => _id)
  const existing = await client.fetch<string[]>('*[_id in $ids]._id', {ids}, {perspective: 'raw'})
  await documents
    .reduce((tx, document) => tx.createIfNotExists(document), client.transaction())
    .commit()
  console.log(
    `"${dataset}": created ${ids.length - existing.length} documents, left ${existing.length} as they were.`,
  )
}
