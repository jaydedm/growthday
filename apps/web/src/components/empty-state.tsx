import Card, { CardProps } from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Image, { ImageProps } from 'next/image';
import { ReactNode } from 'react';

export type EmptyStateProps = Omit<CardProps, 'title'> & {
  image?: ImageProps['src'];
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
};

export function EmptyState({
  image,
  subtitle,
  icon,
  title,
  action,
  ...props
}: EmptyStateProps) {
  return (
    <Card {...props}>
      <CardContent sx={{ py: 3 }}>
        <Stack
          spacing={3}
          direction="column"
          alignItems="center"
          justifyContent="center"
          textAlign="center"
        >
          {image && (
            <Image
              src={image}
              alt=""
              // TODO: server rendering support
              // alt={i18n.t({ id: 'common.emptyState', message: 'Empty State' })}
            />
          )}
          {icon}
          {title && (
            <Typography color="text.secondary" variant="h5" fontWeight={600}>
              {title}
            </Typography>
          )}
          {subtitle && (
            <Typography color="text.secondary">{subtitle}</Typography>
          )}
          {action}
        </Stack>
      </CardContent>
    </Card>
  );
}
