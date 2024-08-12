'use client';

import { useLingui } from '@lingui/react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Image, { ImageProps } from 'next/image';
import { ReactNode } from 'react';

export type EmptyStateProps = {
  image?: ImageProps['src'];
  title?: ReactNode;
  subtitle?: ReactNode;
};

export function EmptyState({ image, subtitle, title }: EmptyStateProps) {
  const { i18n } = useLingui();
  return (
    <Card>
      <CardContent sx={{ textAlign: 'center', py: 3 }}>
        {image && (
          <Image
            src={image}
            alt={i18n.t({ id: 'common.emptyState', message: 'Empty State' })}
          />
        )}
        <Typography color="text.secondary" variant="h5" fontWeight={600}>
          {title}
        </Typography>
        {subtitle && <Typography color="text.secondary">{subtitle}</Typography>}
      </CardContent>
    </Card>
  );
}
