import { RenderHTML } from '@/libs/editor/html';
import type { Schema } from '@/schema';
import { SvgIconProps } from '@mui/material';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import compact from 'lodash-es/compact';
import { ComponentType } from 'react';

import Add from '@mui/icons-material/Add';
import AddCircle from '@mui/icons-material/AddCircle';

import Check from '@mui/icons-material/Check';
import CheckCircle from '@mui/icons-material/CheckCircle';

import Remove from '@mui/icons-material/Remove';
import RemoveCircle from '@mui/icons-material/RemoveCircle';

export type OfferingFeaturesProps = {
  features?: Array<Schema['OfferingFeature']['type'] | undefined | null> | null;
};

const iconMap: Record<
  NonNullable<Schema['OfferingFeature']['type']['icon']>,
  ComponentType<SvgIconProps>
> = {
  ADD: Add,
  ADD_CIRCLE: AddCircle,
  CHECK: Check,
  CHECK_CIRCLE: CheckCircle,
  MINUS: Remove,
  MINUS_CIRCLE: RemoveCircle
};

export function OfferingFeatures({ features }: OfferingFeaturesProps) {
  return (
    <List disablePadding>
      {compact(features).map((feature, index) => {
        const Icon = feature.icon ? iconMap[feature.icon] : undefined;
        return (
          <ListItem
            key={index}
            alignItems="flex-start"
            disableGutters
            sx={{ py: 0.5 }}
          >
            {Icon && (
              <ListItemIcon sx={{ minWidth: 28, marginTop: 0.75 }}>
                <Icon fontSize="small" color="success" />
              </ListItemIcon>
            )}
            <ListItemText>
              <RenderHTML>{feature.title}</RenderHTML>
            </ListItemText>
          </ListItem>
        );
      })}
    </List>
  );
}
