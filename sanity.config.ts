import {itITLocale} from '@sanity/locale-it-it'
import {visionTool} from '@sanity/vision'
import {defineConfig, type DocumentActionComponent, type Template} from 'sanity'
import {structureTool} from 'sanity/structure'
import {
  CORE_PAGE_BLOCKED_ACTIONS,
  CORE_PAGES,
  DATASETS,
  LOCAL_WEBSITE_URL,
  PROJECT_ID,
  publishedId,
  SINGLETON_ACTIONS,
  SINGLETON_TYPES,
  SITE_CREATED_TYPES,
  UNUSED_TYPES,
  WEBSITE_URL,
} from './constants'
import {preview} from './preview'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'
import {pageTemplates} from './templates'

const filterActions = (
  actions: DocumentActionComponent[],
  schemaType: string,
  documentId = '',
): DocumentActionComponent[] => {
  if (SINGLETON_TYPES.has(schemaType)) {
    return actions.filter(({action}) => action && SINGLETON_ACTIONS.has(action))
  }
  if (CORE_PAGES.has(publishedId(documentId))) {
    return actions.filter(({action}) => !action || !CORE_PAGE_BLOCKED_ACTIONS.has(action))
  }
  if (SITE_CREATED_TYPES.has(schemaType)) {
    return actions.filter(({action}) => action !== 'duplicate')
  }
  return actions
}

const baseConfig = {
  projectId: PROJECT_ID,
  schema: {
    types: schemaTypes,
    // Singletons, form submissions and unused types never appear in the "create new" menus.
    templates: (templates: Template[]) => [
      ...pageTemplates,
      ...templates.filter(
        ({schemaType}) =>
          !SINGLETON_TYPES.has(schemaType) &&
          !SITE_CREATED_TYPES.has(schemaType) &&
          !UNUSED_TYPES.has(schemaType) &&
          schemaType !== 'page',
      ),
    ],
  },
  document: {
    actions: (
      actions: DocumentActionComponent[],
      {schemaType, documentId}: {schemaType: string; documentId?: string},
    ) => filterActions(actions, schemaType, documentId),
  },
}

export default defineConfig([
  {
    ...baseConfig,
    name: DATASETS.PRODUCTION,
    title: 'Amici del Cuore Scaligera',
    basePath: '/production',
    dataset: DATASETS.PRODUCTION,
    plugins: [structureTool({structure, title: 'Contenuti'}), preview(WEBSITE_URL), itITLocale()],
  },
  {
    ...baseConfig,
    name: DATASETS.DEVELOPMENT,
    title: 'Amici del Cuore Scaligera · sviluppo',
    subtitle: 'Dataset di prova',
    basePath: '/development',
    dataset: DATASETS.DEVELOPMENT,
    plugins: [
      structureTool({structure, title: 'Contenuti'}),
      preview(LOCAL_WEBSITE_URL),
      visionTool(),
      itITLocale(),
    ],
  },
])
