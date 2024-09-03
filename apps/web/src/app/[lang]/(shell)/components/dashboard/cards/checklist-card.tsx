'use client';

import { Card, CardContent } from '@mui/material';
import { DashboardCardProps } from './types';

export function ChecklistCard({ card, onComplete }: DashboardCardProps) {
  return (
    <Card>
      <CardContent>CHECKLIST CARD</CardContent>
    </Card>
  );
}
