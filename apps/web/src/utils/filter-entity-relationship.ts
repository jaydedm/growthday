import { EntityType } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import compact from 'lodash-es/compact';

type EntityRelationshipFilter = {
  type?: EntityType;
  slugId?: string;
  withoutChildren?: boolean;
};

function isParentEntityItem(
  input: ParentEntityItem | EntityItem | undefined | null
): input is ParentEntityItem {
  return !!(input && 'children' in input && input.children);
}

export function filterEntityRelationship(
  input: ParentEntityItem | EntityItem | undefined | null,
  filter: EntityRelationshipFilter = {},
  result: EntityItem[] = []
): EntityItem[] {
  if (
    input &&
    (!filter.type || input.type === filter.type) &&
    (!filter.slugId || input.slugId === filter.slugId) &&
    (!filter.withoutChildren || !isParentEntityItem(input))
  ) {
    result.push(input as any /* TODO: Determine source of type discrepancy */);
  }

  // // TODO: Entity relation children
  // if (isParentEntityItem(input)) {
  //   const sortedChildren = compact(input.children?.entities).sort(
  //     (a, b) => (a.order = b.order)
  //   );
  //   for (let i = 0; i < sortedChildren.length; i++) {
  //     filterEntityRelationship(sortedChildren[i], filter, result);
  //   }
  // }

  return result;
}
