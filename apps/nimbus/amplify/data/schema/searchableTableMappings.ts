import { MappingTypeMapping } from '@opensearch-project/opensearch/api/types';

export const searchableTables = ['Entity', 'Note', 'Journal', 'Meetup'];
export type TableName = (typeof searchableTables)[number];
export const searchableTableMappings: Record<
  TableName,
  MappingTypeMapping['properties']
> = {
  Entity: {
    entityType: { type: 'keyword' },
    title: { type: 'search_as_you_type' },
    description: { type: 'text' },
    publishAt: { type: 'date' },
    liveState: { type: 'keyword' },
    startTime: { type: 'date' },
    duration: { type: 'double' },
    validUntil: { type: 'date' },
    visibility: { type: 'keyword' },
    slugId: { type: 'keyword' },
    images: { type: 'nested' },
    tags: { type: 'keyword' },
    requiredEntitlements: { type: 'keyword' }
  },
  Note: {
    content: { type: 'text' },
    pinnedState: { type: 'keyword' },
    entityType: { type: 'keyword' },
    parentType: { type: 'keyword' },
    owner: { type: 'keyword' },
    entityId: { type: 'keyword' },
    parentId: { type: 'keyword' },
    createdAt: { type: 'date' }
  },
  Journal: {
    responses: { type: 'text' },
    journalType: { type: 'keyword' },
    datetime: { type: 'date' },
    owner: { type: 'keyword' },
    images: { type: 'nested' }
  },
  Meetup: {
    title: { type: 'text' },
    agenda: { type: 'text' },
    liveState: { type: 'keyword' },
    startTime: { type: 'date' },
    endTime: { type: 'date' },
    visibility: { type: 'keyword' },
    slugId: { type: 'keyword' },
    owner: { type: 'keyword' }
  }
};
