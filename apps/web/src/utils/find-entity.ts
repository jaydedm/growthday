import { AssetType, EntityImageType } from '@/__generated__/API';
import {
  EntityItem,
  ListEntityItem,
  ParentEntityItem,
  SearchEntityItem,
} from '@/api/entities/types';
import sortBy from 'lodash-es/sortBy';
import compact from 'lodash-es/compact';

export function findEntityImages(
  entity:
    | ListEntityItem
    | ParentEntityItem
    | EntityItem
    | SearchEntityItem
    | undefined,
  ...imageTypes: EntityImageType[]
) {
  if (entity?.images && Array.isArray(entity.images)) {
    return sortBy(
      compact(entity.images).filter((image) =>
        imageTypes.includes(image.imageType as EntityImageType)
      ),
      (item) => imageTypes.indexOf(item.imageType as EntityImageType)
    );
  }
  return [];
}

export function findEntityAssets(
  entity: EntityItem | undefined,
  ...assetTypes: AssetType[]
) {
  if (entity?.assets && Array.isArray(entity.assets)) {
    return sortBy(
      compact(entity.assets).filter((asset) =>
        assetTypes.includes(asset.assetType as unknown as AssetType)
      ),
      (item) => assetTypes.indexOf(item.assetType as unknown as AssetType)
    );
  }
  return [];
}
