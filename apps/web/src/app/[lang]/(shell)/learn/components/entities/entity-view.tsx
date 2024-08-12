import { AssetType } from '@/__generated__/API';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { getFileNameFromUrl } from '@/utils/get-file-name-from-url';
import { Trans } from '@lingui/macro';
import Link from '@mui/material/Link';
import { findEntityAssets } from '@/utils/find-entity';
import { RenderHTML } from '@/libs/editor/html';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { EntityPlayback } from '../playback/entity-playback';

export type EntityViewProps = {
  parentEntity?: ParentEntityItem;
  entity: EntityItem;
};

export async function EntityView({ parentEntity, entity }: EntityViewProps) {
  const resources = findEntityAssets(entity, AssetType.PDF_URL);
  return (
    <Card sx={{ overflow: 'visible' }}>
      <EntityPlayback
        title={entity.title}
        subtitle={parentEntity?.title}
        entity={entity}
        parentEntity={parentEntity}
      />
      <CardContent>
        <Stack direction={{ xs: 'column', lg: 'row' }}>
          <Stack flex="1" direction="column">
            <Typography fontWeight={500} variant="h6" component="h2">
              {entity.title}
            </Typography>
            <RenderHTML color="text.secondary">{entity.description}</RenderHTML>
          </Stack>
          {resources.length > 0 && (
            <Stack
              direction="column"
              sx={{
                flex: {
                  xs: '0 0 100%',
                  lg: '0 0 220px'
                },
                borderLeftColor: 'divider',
                borderLeftStyle: 'solid',
                pl: {
                  xs: 0,
                  lg: 2
                },
                borderLeftWidth: {
                  xs: 0,
                  lg: '1px'
                }
              }}
            >
              <Typography fontWeight={600}>
                <Trans id="learn.resourcesTitle">Resources</Trans>
              </Typography>
              {resources.map((resource) => {
                const filename = getFileNameFromUrl(resource.locator);
                return (
                  <Link
                    key={resource.id}
                    fontWeight={500}
                    variant="subtitle2"
                    href={resource.locator}
                    target="_blank"
                  >
                    {resource.title || filename}
                  </Link>
                );
              })}
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
