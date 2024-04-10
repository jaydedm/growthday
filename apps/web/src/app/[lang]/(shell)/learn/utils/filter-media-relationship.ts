import { MediaType } from '@/API';
import { GetMediaItem, GetMediaParentItem } from '../types';

type MediaRelationshipFilter = {
  mediaType?: MediaType;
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
    (!filter.mediaType || input.mediaType === filter.mediaType) &&
    (!filter.slugId || input.slugId === filter.slugId) &&
    (!filter.id || input.id === filter.id)
  ) {
    result.push(input);
  }

  if (
    input &&
    'childRelationships' in input &&
    input.childRelationships?.medias?.items?.length
  ) {
    for (let i = 0; i < input.childRelationships.medias.items.length; i++) {
      filterMediaRelationship(
        input.childRelationships.medias.items[i],
        filter,
        result
      );
    }
  }

  return result;
}
