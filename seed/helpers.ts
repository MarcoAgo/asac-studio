import {randomUUID} from 'node:crypto'
import {DEFAULT_LANGUAGE} from '../constants'

export type SeedDocument = {_id: string; _type: string; [field: string]: unknown}

// Fixed IDs, shared by the two seeds.
export const PAGES = {
  home: 'page-home',
  kitchenSink: 'page-kitchen-sink',
  association: 'page-association',
  transparency: 'page-transparency',
  activities: 'page-activities',
  events: 'page-events',
  news: 'page-news',
  support: 'page-support',
  contacts: 'page-contacts',
  membership: 'page-membership',
  privacy: 'page-privacy',
}

export const arg = (name: string) => {
  const index = process.argv.indexOf(`--${name}`)
  return index === -1 ? undefined : process.argv[index + 1]
}

export const key = () => randomUUID().slice(0, 12)

export const keyed = <T extends object>(items: T[]) => items.map((item) => ({_key: key(), ...item}))

export const ref = (id: string) => ({_type: 'reference', _ref: id})

export const language = {language: DEFAULT_LANGUAGE}

const block = (text: string) => ({
  _type: 'block',
  _key: key(),
  style: 'normal',
  markDefs: [] as object[],
  children: [{_type: 'span', _key: key(), text, marks: [] as string[]}],
})

export const paragraphs = (...texts: string[]) => texts.map(block)

export const heading = (style: 'h2' | 'h3', text: string) => ({...block(text), style})

export const bullets = (...texts: string[]) =>
  texts.map((text) => ({...block(text), listItem: 'bullet', level: 1}))

// A paragraph whose `[label]` parts become links, in order.
export const linked = (text: string, ...links: object[]) => {
  const markDefs = keyed(links)
  let next = 0

  return {
    ...block(''),
    markDefs,
    children: text
      .split(/(\[[^\]]+\])/)
      .filter(Boolean)
      .map((part) => {
        const isLink = part.startsWith('[')
        return {
          _type: 'span',
          _key: key(),
          text: isLink ? part.slice(1, -1) : part,
          marks: isLink ? [markDefs[next++]._key] : [],
        }
      }),
  }
}

export const toPage = (id: string, label: string, style = 'button', anchor?: string) => ({
  _type: 'action',
  label,
  style,
  link: {_type: 'link', type: 'internal', internal: ref(id), ...(anchor && {anchor})},
})

export const external = (url: string, label: string, style = 'button') => ({
  _type: 'action',
  label,
  style,
  link: {_type: 'link', type: 'external', external: url},
})

export const figure = (assetId: string, alt: string, caption?: string) => ({
  _type: 'figure',
  asset: ref(assetId),
  alt,
  ...(caption && {caption}),
})

export const fact = (label: string, value: string) => ({_type: 'factRow', label, value})

export const page = (id: string, title: string, slug: string, sections: object[]) => ({
  _id: id,
  _type: 'page',
  ...language,
  title,
  slug: {_type: 'slug', current: slug},
  sections: keyed(sections),
})
