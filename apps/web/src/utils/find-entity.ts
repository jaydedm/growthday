// import { AssetType, EntityImageType } from '@/__generated__/API';
// import {
//   GetEntityItem,
//   GetEntityParentItem,
// } from '@/app/[lang]/(shell)/learn/types';
// import compact from 'lodash-es/compact';

// export function findEntityImages(
//   entity: GetEntityItem | GetEntityParentItem | undefined,
//   ...imageTypes: EntityImageType[]
// ) {
//   return compact(entity?.images?.items)
//     .filter((image) => imageTypes.includes(image.imageType as any))
//     .sort(
//       (a, b) =>
//         imageTypes.indexOf(a.imageType as any) - imageTypes.indexOf(b.imageType as any)
//     );
// }

// export function findEntityAssets(
//   entity: GetEntityItem | undefined,
//   ...assetTypes: AssetType[]
// ) {
//   return compact(entity?.playbackContents?.items)
//     .filter((asset) => assetTypes.includes(asset.assetType as any))
//     .sort(
//       (a, b) =>
//         assetTypes.indexOf(a.assetType as any) - assetTypes.indexOf(b.assetType as any)
//     );
// }
