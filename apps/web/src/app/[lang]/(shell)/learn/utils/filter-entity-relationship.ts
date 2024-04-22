import { EntityType } from '@/API';
import { GetEntityItem, GetEntityParentItem } from '../types';

type EntityRelationshipFilter = {
  entityType?: EntityType;
  slugId?: string;
  id?: string;
};

export function filterEntityRelationship(
  input: GetEntityParentItem | GetEntityItem | undefined | null,
  filter: EntityRelationshipFilter = {},
  result: GetEntityItem[] = []
): GetEntityItem[] {
  if (
    input &&
    (!filter.entityType || input.entityType === filter.entityType) &&
    (!filter.slugId || input.slugId === filter.slugId) &&
    (!filter.id || input.id === filter.id)
  ) {
    result.push(input);
  }

  if (input && 'children' in input && input.children?.items?.length) {
    for (let i = 0; i < input.children.items.length; i++) {
      filterEntityRelationship(input.children.items[i], filter, result);
    }
  }

  return result;
}
