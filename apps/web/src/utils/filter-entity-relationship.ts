import { EntityType } from '@/__generated__/API';
import compact from 'lodash-es/compact';
// import {
//   GetEntityItem,
//   GetEntityParentItem,
// } from '@/app/[lang]/(shell)/learn/types';

type EntityRelationshipFilter = {
  entityType?: EntityType;
  slugId?: string;
  id?: string;
  withoutChildren?: boolean;
};

// function isParentEntityItem(
//   input: GetEntityParentItem | GetEntityItem | undefined | null
// ): input is GetEntityParentItem {
//   return !!(input && 'children' in input && input.children?.items?.length);
// }

// export function filterEntityRelationship(
//   input: GetEntityParentItem | GetEntityItem | undefined | null,
//   filter: EntityRelationshipFilter = {},
//   result: GetEntityItem[] = []
// ): GetEntityItem[] {
//   if (
//     input &&
//     (!filter.entityType || input.entityType === filter.entityType as any) &&
//     (!filter.slugId || input.slugId === filter.slugId) &&
//     (!filter.id || input.id === filter.id) &&
//     (!filter.withoutChildren || !isParentEntityItem(input))
//   ) {
//     result.push(input);
//   }

//   if (isParentEntityItem(input)) {
//     const sortedChildren = compact(input.children?.items).sort(
//       (a, b) => (a.order = b.order)
//     );
//     for (let i = 0; i < sortedChildren.length; i++) {
//       filterEntityRelationship(sortedChildren[i], filter, result);
//     }
//   }

//   return result;
// }
