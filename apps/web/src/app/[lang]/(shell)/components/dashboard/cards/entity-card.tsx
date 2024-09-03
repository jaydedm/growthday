'use client';

import { Card, CardContent } from '@mui/material';
import { DashboardCardProps } from './types';

export function EntityCard({ card, onComplete }: DashboardCardProps) {
  return (
    <Card>
      <CardContent>ENTITY CARD</CardContent>
    </Card>
  );
}
