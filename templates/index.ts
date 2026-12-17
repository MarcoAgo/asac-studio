import type {Template} from 'sanity'
import {DEFAULT_LANGUAGE} from '../constants'
import {placeholder} from './placeholder'

const key = () => crypto.randomUUID().slice(0, 12)

const keyed = (items: object[]) => items.map((item) => ({_key: key(), ...item}))

const paragraph = (what: string) => [
  {
    _type: 'block',
    _key: key(),
    style: 'normal',
    markDefs: [],
    children: [{_type: 'span', _key: key(), text: placeholder(what), marks: []}],
  },
]

const contactAction = {
  _type: 'action',
  label: 'Scrivici',
  style: 'button',
  link: {_type: 'link', type: 'internal', internal: {_type: 'reference', _ref: 'page-contacts'}},
}

const header = () => ({
  _type: 'pageHeader',
  title: placeholder('qui il titolo'),
  subtitle: placeholder('una riga che dice cosa si trova qui'),
  variant: 'default',
})

const story = () => ({
  _type: 'imageWithText',
  title: placeholder('il titolo del capitolo'),
  text: paragraph('qui il testo: due o tre frasi bastano'),
  imagePosition: 'right',
  background: 'bone',
})

const questions = () => ({
  _type: 'faq',
  title: 'Domande frequenti',
  items: keyed([
    {
      _type: 'faqItem',
      question: placeholder('una domanda che vi fanno spesso'),
      answer: paragraph('la risposta'),
    },
  ]),
  background: 'stone',
})

const invitation = () => ({
  _type: 'callToAction',
  title: placeholder('una frase che invita a partecipare'),
  actions: keyed([contactAction]),
  background: 'artery',
})

const pageTemplate = (id: string, title: string, sections: () => object[]): Template => ({
  id,
  title,
  schemaType: 'page',
  value: () => ({language: DEFAULT_LANGUAGE, sections: keyed(sections())}),
})

// The "new page" menu: the sections are already there, the editor replaces
// the texts in square brackets.
export const pageTemplates: Template[] = [
  pageTemplate('page-info', 'Pagina informativa (testo, foto, domande)', () => [
    header(),
    story(),
    questions(),
    invitation(),
  ]),
  pageTemplate('page-project', 'Iniziativa o progetto (racconto e tappe)', () => [
    header(),
    story(),
    {
      _type: 'journey',
      title: 'Come funziona',
      steps: keyed(
        ['il primo passo', 'il secondo passo', 'il terzo passo'].map((step) => ({
          _type: 'step',
          title: placeholder(step),
          text: placeholder('cosa succede'),
        })),
      ),
      background: 'stone',
    },
    invitation(),
  ]),
  pageTemplate('page-fundraising', 'Raccolta fondi (bonifico e 5×1000)', () => [
    header(),
    story(),
    {_type: 'bankTransfer', title: 'Con un bonifico', account: 1, background: 'vein'},
    {
      _type: 'fivePerThousand',
      title: 'Con il 5×1000',
      variant: 'banner',
      background: 'stone',
    },
  ]),
  pageTemplate('page-empty', 'Pagina vuota (solo il titolo)', () => [header()]),
]
