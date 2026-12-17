import {Box, Stack, Text} from '@sanity/ui'
import type {ObjectInputProps} from 'sanity'
import {SECTION_CATALOGUE_URL} from '../constants'

// The fields of a section, after a link to the same section on the website's
// catalogue (its anchors are the section type names).
export const SectionInput = (props: ObjectInputProps) => (
  <Stack gap={5}>
    <Box>
      <Text size={1}>
        <a
          href={`${SECTION_CATALOGUE_URL}#${props.schemaType.name}`}
          rel="noreferrer"
          target="_blank"
        >
          Guarda un esempio di questa sezione ↗
        </a>
      </Text>
    </Box>
    {props.renderDefault(props)}
  </Stack>
)
