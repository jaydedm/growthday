// import { AssetType } from '@/__generated__/API';
// import { getFileNameFromUrl } from '../../../../../utils/get-file-name-from-url';
// import { Trans } from '@lingui/macro';
// import Link from '@mui/material/Link';
// import { findEntityAssets } from '../../../../../utils/find-entity';
// import { BackLink } from '@/components/back-link';
// import { PageLayout } from '@/components/layouts/page-layout';
// import { Markdown } from '@/components/markdown';
// import Card from '@mui/material/Card';
// import CardContent from '@mui/material/CardContent';
// import Stack from '@mui/material/Stack';
// import Typography from '@mui/material/Typography';
// import { GetEntityItem, GetEntityParentItem } from '../types';
// import { MediaPlayback } from './media-playback';

// export type MediaViewProps = {
//   parentEntity?: GetEntityParentItem;
//   entity: GetEntityItem;
// };

// export async function MediaView({ parentEntity, entity }: MediaViewProps) {
//   const resources = findEntityAssets(entity, AssetType.PDF_URL);
//   return (
//     <PageLayout>
//       <Stack spacing={2} direction="column">
//         <div>
//           <BackLink href="/learn" />
//         </div>
//         {parentEntity && (
//           <Typography fontWeight={500} variant="h5" component="h1">
//             {parentEntity?.title}
//           </Typography>
//         )}
//         <Card sx={{ overflow: 'visible' }}>
//           <MediaPlayback
//             title={entity.title}
//             subtitle={parentEntity?.title}
//             entity={entity}
//             parentEntity={parentEntity}
//           />
//           <CardContent>
//             <Stack direction={{ xs: 'column', lg: 'row' }}>
//               <Stack flex="1" direction="column">
//                 <Typography fontWeight={500} variant="h6" component="h2">
//                   {entity.title}
//                 </Typography>
//                 <Markdown color="text.secondary">{entity.description}</Markdown>
//               </Stack>
//               {resources.length > 0 && (
//                 <Stack
//                   direction="column"
//                   sx={{
//                     flex: {
//                       xs: '0 0 100%',
//                       lg: '0 0 220px',
//                     },
//                     borderLeftColor: 'divider',
//                     borderLeftStyle: 'solid',
//                     pl: {
//                       xs: 0,
//                       lg: 2,
//                     },
//                     borderLeftWidth: {
//                       xs: 0,
//                       lg: '1px',
//                     },
//                   }}
//                 >
//                   <Typography fontWeight={600}>
//                     <Trans id="learn.resourcesTitle">Resources</Trans>
//                   </Typography>
//                   {resources.map((resource) => {
//                     const filename = getFileNameFromUrl(resource.locator);
//                     return (
//                       <Link
//                         key={resource.id}
//                         fontWeight={500}
//                         variant="subtitle2"
//                         href={resource.locator}
//                         target="_blank"
//                       >
//                         {resource.title || filename}
//                       </Link>
//                     );
//                   })}
//                 </Stack>
//               )}
//             </Stack>
//           </CardContent>
//         </Card>
//       </Stack>
//     </PageLayout>
//   );
// }
