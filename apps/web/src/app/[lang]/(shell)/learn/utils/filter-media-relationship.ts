import { EntityType } from '@/API';
import { GetMediaItem, GetMediaParentItem } from '../types';

type MediaRelationshipFilter = {
  mediaType?: EntityType;
  slugId?: string;
  id?: string;
};

export function filterMediaRelationship(
  input: GetMediaParentItem | GetMediaItem | undefined | null,
  filter: MediaRelationshipFilter = {},
  result: GetMediaItem[] = []
): GetMediaItem[] {
  if (
    input &&
    (!filter.mediaType || input.entityType === filter.mediaType) &&
    (!filter.slugId || input.slugId === filter.slugId) &&
    (!filter.id || input.id === filter.id)
  ) {
    result.push(input);
  }

  if (
    input &&
    'childRelationships' in input &&
    input.children?.items?.length
  ) {
    for (let i = 0; i < input.children.items.length; i++) {
      filterMediaRelationship(
        input.children.items[i],
        filter,
        result
      );
    }
  }

  return result;
}
