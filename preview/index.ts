import {EyeOpenIcon} from '@sanity/icons/EyeOpen'
import {defineDocuments, defineLocations, presentationTool} from 'sanity/presentation'

const HOME_SLUG = 'home'

const toSegments = (value: unknown) => (Array.isArray(value) ? value.join('/') : String(value))

// Which document each address shows: the form opens next to the page.
const mainDocuments = defineDocuments([
  {
    route: ['/it', '/it/'],
    filter: '_type == "page" && _id == *[_id == "settings"][0].homePage._ref',
  },
  {route: '/it/eventi/:slug', filter: '_type == "event" && slug.current == $slug'},
  {route: '/it/news/:slug', filter: '_type == "news" && slug.current == $slug'},
  {
    route: '/it/*path',
    resolve: ({params}) => ({
      filter: '_type == "page" && slug.current == $slug',
      params: {slug: toSegments(params.path)},
    }),
  },
])

const everywhere = {message: 'Compare in tutte le pagine', tone: 'positive'} as const

// Where each document shows up: the link at the top of its form.
const locations = {
  page: defineLocations({
    select: {title: 'title', slug: 'slug.current'},
    resolve: (doc) =>
      doc?.slug
        ? {
            locations: [
              {
                title: doc.title || 'Pagina',
                href: doc.slug === HOME_SLUG ? '/it' : `/it/${doc.slug}`,
              },
            ],
          }
        : null,
  }),
  event: defineLocations({
    select: {title: 'title', slug: 'slug.current'},
    resolve: (doc) => ({
      locations: [
        ...(doc?.slug ? [{title: doc.title || 'Evento', href: `/it/eventi/${doc.slug}`}] : []),
        {title: 'Tutti gli eventi', href: '/it/eventi'},
      ],
    }),
  }),
  news: defineLocations({
    select: {title: 'title', slug: 'slug.current'},
    resolve: (doc) => ({
      locations: [
        ...(doc?.slug ? [{title: doc.title || 'Notizia', href: `/it/news/${doc.slug}`}] : []),
        {title: 'Tutte le notizie', href: '/it/news'},
      ],
    }),
  }),
  activity: defineLocations({locations: [{title: 'Attività', href: '/it/attivita'}]}),
  person: defineLocations({locations: [{title: 'Associazione', href: '/it/associazione'}]}),
  publicDocument: defineLocations({
    locations: [{title: 'Trasparenza', href: '/it/associazione/trasparenza'}],
  }),
  navigation: defineLocations(everywhere),
  settings: defineLocations(everywhere),
}

// The website inside the Studio, drafts included: a click on a section opens
// its fields, and every edit shows up in the page.
export const preview = (websiteUrl: string) =>
  presentationTool({
    name: 'anteprima',
    title: 'Anteprima',
    icon: EyeOpenIcon,
    allowOrigins: [websiteUrl],
    previewUrl: {
      initial: `${websiteUrl}/it`,
      previewMode: {enable: '/_preview/enable', disable: '/_preview/disable'},
    },
    resolve: {mainDocuments, locations},
  })
