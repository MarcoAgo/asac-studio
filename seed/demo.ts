/**
 * Sample activities, events, news and PDFs to show the Studio to the association.
 * Every title ends with "(prova)". `--remove` deletes exactly these.
 *
 *   npx sanity exec seed/demo.ts --with-user-token -- --dataset production [--remove]
 */
import {getCliClient} from 'sanity/cli'
import {API_VERSION, DATASETS} from '../constants'
import {type SeedDocument, arg, figure, heading, language, paragraphs, ref} from './helpers'

const dataset = arg('dataset')
if (!dataset || !Object.values<string>(DATASETS).includes(dataset)) {
  throw new Error('Pass --dataset production or --dataset development.')
}

const client = getCliClient({apiVersion: API_VERSION}).withConfig({dataset})

const SAMPLE_CAPTION = 'Immagine illustrativa generata con AI.'

// The photos the launch seed already uploaded.
const PHOTOS = {
  square: figure(
    'image-ad6c3799a04b9eed41a3ae849007df43c788cc59-1400x763-jpg',
    'Persone a un gazebo di prevenzione in una piazza',
    SAMPLE_CAPTION,
  ),
  meeting: figure(
    'image-3c94b7a4bece28959a192131ba98e2e03d23e1c0-1400x763-jpg',
    'Un convegno in un auditorium pieno, un relatore parla dal palco',
    SAMPLE_CAPTION,
  ),
}

const slug = (current: string) => ({slug: {_type: 'slug', current}})

const activities: SeedDocument[] = [
  {
    _id: 'demo-activity-square',
    _type: 'activity',
    title: 'Una giornata in piazza (prova)',
    ...slug('prova-in-piazza'),
    description: paragraphs(
      'Attività di prova. Un gazebo in centro, i volontari e il materiale informativo: qui si racconta in due righe cosa succede.',
    ),
    audience: 'Tutti',
    howToTakePart: 'Passa a trovarci, senza iscrizione',
    category: 'square',
    image: PHOTOS.square,
    order: 10,
  },
  {
    _id: 'demo-activity-meeting',
    _type: 'activity',
    title: 'Una serata insieme (prova)',
    ...slug('prova-serata'),
    description: paragraphs(
      'Attività di prova. Un incontro aperto a tutti, con un ospite e il tempo per le domande.',
    ),
    audience: 'Soci e cittadini',
    howToTakePart: 'Ingresso libero',
    category: 'meeting',
    image: PHOTOS.meeting,
    order: 11,
  },
]

const events: SeedDocument[] = [
  {
    _id: 'demo-event-past',
    _type: 'event',
    ...language,
    title: "Camminata d'autunno (prova)",
    ...slug('prova-camminata-autunno'),
    category: 'walk',
    start: '2026-11-15T08:00:00.000Z',
    end: '2026-11-15T10:00:00.000Z',
    location: 'Parco delle Colombare',
    description: paragraphs('Evento di prova già passato: si trova nell’archivio.'),
    free: true,
    howToTakePart: paragraphs('Ritrovo alla partenza, senza iscrizione.'),
    featured: false,
  },
  {
    _id: 'demo-event-walk',
    _type: 'event',
    ...language,
    title: 'Camminata di inizio anno (prova)',
    ...slug('prova-camminata-inizio-anno'),
    category: 'walk',
    start: '2027-01-17T08:30:00.000Z',
    end: '2027-01-17T10:30:00.000Z',
    location: 'Piazza Bra',
    description: [
      ...paragraphs('Evento di prova. Si parte insieme e si arriva insieme, al passo di tutti.'),
      heading('h2', 'Cosa portare'),
      ...paragraphs('Scarpe comode, una giacca e un po’ d’acqua.'),
    ],
    free: true,
    howToTakePart: paragraphs('Ritrovo alla partenza, senza iscrizione.'),
    featured: true,
  },
  {
    _id: 'demo-event-meeting',
    _type: 'event',
    ...language,
    title: 'Serata aperta a tutti (prova)',
    ...slug('prova-serata-aperta'),
    category: 'meeting',
    start: '2027-02-12T19:30:00.000Z',
    end: '2027-02-12T21:00:00.000Z',
    location: 'Sede dell’associazione',
    image: PHOTOS.meeting,
    description: paragraphs('Evento di prova. Un incontro con il tempo per le domande.'),
    free: true,
    howToTakePart: paragraphs('Ingresso libero fino a esaurimento dei posti.'),
    featured: false,
  },
]

const news: SeedDocument[] = [
  {
    _id: 'demo-news-site',
    _type: 'news',
    ...language,
    title: 'Il nuovo sito è in arrivo (prova)',
    ...slug('prova-nuovo-sito'),
    date: '2026-12-17',
    tags: ['association'],
    excerpt: 'Notizia di prova: il riassunto compare negli elenchi e sotto il titolo.',
    body: [
      ...paragraphs('Questo è il testo di una notizia di prova.'),
      heading('h2', 'Un titolo di capitolo'),
      ...paragraphs('Ogni capitolo aiuta chi legge a trovare subito quello che cerca.'),
    ],
    featured: false,
  },
  {
    _id: 'demo-news-square',
    _type: 'news',
    ...language,
    title: 'Una domenica in piazza, com’è andata (prova)',
    ...slug('prova-domenica-in-piazza'),
    date: '2026-12-06',
    tags: ['events'],
    image: PHOTOS.square,
    excerpt: 'Notizia di prova: il resoconto di una giornata, con una foto.',
    body: paragraphs(
      'Questo è il resoconto di prova di una giornata insieme.',
      'Bastano poche righe e una foto: chi non c’era capisce cosa si è perso.',
    ),
    featured: false,
  },
  {
    _id: 'demo-news-dates',
    _type: 'news',
    ...language,
    title: 'Le date delle prossime camminate (prova)',
    ...slug('prova-date-camminate'),
    date: '2026-11-28',
    tags: ['events'],
    excerpt: 'Notizia di prova, senza foto.',
    body: paragraphs('Le date complete sono sempre nella pagina Eventi.'),
    featured: false,
  },
]

// A one-page PDF, written by hand: no library for three sample files.
const createPdf = (title: string) => {
  const lines = [
    title,
    'Documento di prova, senza valore.',
    'Associazione Amici del Cuore Scaligera',
  ]
  const text = lines
    .map((line, index) => `BT /F1 ${index ? 14 : 24} Tf 60 ${760 - index * 34} Td (${line}) Tj ET`)
    .join('\n')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R /Lang (it-IT) >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
  ]
  let body = '%PDF-1.4\n'
  const offsets = objects.map((object, index) => {
    const offset = body.length
    body += `${index + 1} 0 obj\n${object}\nendobj\n`
    return String(offset).padStart(10, '0')
  })
  const start = body.length
  return Buffer.from(
    `${body}xref\n0 6\n0000000000 65535 f \n${offsets.map((offset) => `${offset} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`,
    'latin1',
  )
}

const PDFS = [
  {id: 'statute', title: 'Statuto (prova)', category: 'statute'},
  {id: 'statement', title: 'Bilancio 2025 (prova)', category: 'financialStatement', year: 2025},
  {id: 'form', title: 'Modulo di iscrizione (prova)', category: 'forms'},
]

const uploadPdfs = (): Promise<SeedDocument[]> =>
  Promise.all(
    PDFS.map(async ({id, title, ...fields}) => {
      const asset = await client.assets.upload('file', createPdf(title), {
        contentType: 'application/pdf',
        filename: `${id}-prova.pdf`,
      })
      return {
        _id: `demo-document-${id}`,
        _type: 'publicDocument',
        title,
        ...fields,
        file: {_type: 'file', asset: ref(asset._id)},
      }
    }),
  )

const documents = [...activities, ...events, ...news]
const ids = [...documents.map(({_id}) => _id), ...PDFS.map(({id}) => `demo-document-${id}`)]

if (process.argv.includes('--remove')) {
  const files = await client.fetch<string[]>(
    '*[_id in $ids && defined(file.asset)].file.asset._ref',
    {
      ids,
    },
  )
  await ids.reduce((tx, id) => tx.delete(id).delete(`drafts.${id}`), client.transaction()).commit()
  await Promise.all(files.map((id) => client.delete(id)))
  console.log(`"${dataset}": removed the ${ids.length} sample documents.`)
} else {
  const all = [...documents, ...(await uploadPdfs())]
  await all.reduce((tx, doc) => tx.createIfNotExists(doc), client.transaction()).commit()
  console.log(`"${dataset}": the ${all.length} sample documents are in place.`)
}
