import { AssetType, EntityImageType } from '@/__generated__/API';
import {
  GetEntityItem,
  GetEntityParentItem,
} from '@/app/[lang]/(shell)/learn/types';
import compact from 'lodash-es/compact';

export function findEntityImages(
  entity: GetEntityItem | GetEntityParentItem | undefined,
  ...imageTypes: EntityImageType[]
) {
  return compact(entity?.images?.items)
    .filter((image) => imageTypes.includes(image.imageType))
    .sort(
      (a, b) =>
        imageTypes.indexOf(a.imageType) - imageTypes.indexOf(b.imageType)
    );
}

export function findEntityAssets(
  entity: GetEntityItem | undefined,
  ...assetTypes: AssetType[]
) {
  return compact(entity?.playbackContents?.items)
    .filter((asset) => assetTypes.includes(asset.assetType))
    .sort(
      (a, b) =>
        assetTypes.indexOf(a.assetType) - assetTypes.indexOf(b.assetType)
    );
}
