'use client';
import { Card, CardHeader, CardContent, Typography, Box } from '@mui/material';
import Tooltip from '@mui/material/Tooltip';
import { InfoOutlined, } from '@mui/icons-material';
import IconButton from '@mui/material/IconButton';
import { DashboardCardProps } from './types';
import { ChecklistList } from '../../../checklists/components/checklist-list';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';

export function ChecklistCard({ card, onComplete }: DashboardCardProps) {

  const { i18n } = useLingui();

  return (
    <Card>
      <CardHeader
        title={
          <Box sx={{ width: '100%', justifyContent: 'space-between', display: 'flex' }}>
            <Typography variant="h6" fontWeight={600}>
              <Trans id="dashboard.checklistTitle">
                Today&apos;s Checklist
              </Trans>
            </Typography>
            <Tooltip title={
              i18n.t({
                id: 'checklist-item.checklist-options',
                message: 'Checklist Options'
              })
            } placement="top-start">
              <IconButton aria-label="fingerprint" color="secondary">
                <InfoOutlined fontSize="medium" />
              </IconButton>
            </Tooltip>
          </Box>
        }
      />
      <CardContent>
        <ChecklistList onComplete={onComplete} />
      </CardContent>
    </Card>
  );
}
