import { AssetType, EntityImageType } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import compact from 'lodash-es/compact';

export function findEntityImages(
  entity: ParentEntityItem | EntityItem | undefined,
  ...imageTypes: EntityImageType[]
) {
  return entity?.images && Array.isArray(entity.images)
    ? compact(entity.images)
        .filter((image) => imageTypes.includes(image.type as EntityImageType))
        .sort(
          (a, b) =>
            imageTypes.indexOf(a.type as EntityImageType) -
            imageTypes.indexOf(b.type as EntityImageType)
        )
    : undefined;
}

export function findEntityAssets(
  entity: EntityItem | undefined,
  ...assetTypes: AssetType[]
) {
  // // TODO: Entity assets lazy load
  // return entity?.assets && Array.isArray(entity.assets)
  //   ? compact(entity.assets)
  //       .filter((asset) => assetTypes.includes(asset.type as AssetType))
  //       .sort(
  //         (a, b) =>
  //           assetTypes.indexOf(a.type as AssetType) -
  //           assetTypes.indexOf(b.type as AssetType)
  //       )
  //   : undefined;
  return undefined;
}
