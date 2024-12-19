'use client'

import { Fragment } from 'react';
import { AssetType } from '@/__generated__/API';
import { Button, Link } from '@mui/material';
import { EntityItem, ParentEntityItem } from '@/api/entities/types';
import { findEntityAssets } from '@/utils/find-entity';
import { getFileNameFromUrl } from '@/utils/get-file-name-from-url';
import { useUpsellOffering } from '@/entitlements/hooks/use-upsell-offering';

export type EntityResourcesProps = {
  parentEntity?: ParentEntityItem;
  entity: EntityItem;
};

export function EntityResources({ entity, parentEntity }: EntityResourcesProps) {
  const resources = findEntityAssets(entity, AssetType.PDF_URL);

  const { isEntitled, showUpsell } = useUpsellOffering({
    requiredEntitlements: entity?.requiredEntitlements as string[]
      || parentEntity?.requiredEntitlements as string[]
      || []
  });

  return (
    <Fragment>
      {resources.map((resource) => {
        const filename = getFileNameFromUrl(resource.locator);
        if (isEntitled) {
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
        } else {
          return (
            <Button
              key={resource.id}
              variant="text"
              onClick={() => {
                showUpsell();
              }}
            >
              {resource.title || filename}
            </Button>
          )
        }
      })}
    </Fragment>
  )
}
